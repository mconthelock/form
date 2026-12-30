import $ from "jquery";
import select2 from "select2";
import "select2/dist/css/select2.min.css";
import "@amec/webasset/css/select2.min.css";
import { setSelect2 } from "@amec/webasset/select2";
import { showLoader } from "@amec/webasset/preloader";
import { formatDate } from "@amec/webasset/dayjs";
import {
	showMessage,
	showErrorMessage,
	showConfirm,
} from "@amec/webasset/utils";
import {
	getClaimByFormKey,
	getClaimById,
	getClaimMasters,
	getOrderDetail,
	getOrderReceivings,
	saveClaimSlip,
	searchVendors,
	triggerClaimFlowHook,
	updateClaimPricing,
} from "./data";
import {
	appendManualItemRow,
	collectAndValidateItems,
	collectAndValidateManualItems,
	collectBuyerItemPrices,
	escapeHtml,
	reindexManualRows,
	renderItemsTable,
	renderManualItemsTable,
	updateManualTotals,
	updateSelectedCounter,
} from "./items";

select2();

const state = {
	mode: "PO", // "PO" | "MANUAL"
	masters: { troubles: [], models: [], amecOpinions: [], documentStatuses: [] },
	claim: null,
	poOrder: null,
	receivings: null,
	selectedFiles: [],
};

const STATUS_BADGES = {
	DRAFT: { cls: "badge-ghost", label: "DRAFT" },
	PENDING_APPROVAL: { cls: "badge-warning", label: "PENDING APPROVAL" },
	ISSUED_TO_VENDOR: { cls: "badge-info", label: "ISSUED TO VENDOR" },
	WAITING_REPLACEMENT: { cls: "badge-warning", label: "WAITING REPLACEMENT" },
	WAITING_DEBIT_NOTE: { cls: "badge-secondary", label: "WAITING DEBIT NOTE" },
	CLOSED_BY_REPLACEMENT: { cls: "badge-success", label: "CLOSED (REPLACEMENT)" },
	CLOSED_BY_DEBIT_NOTE: { cls: "badge-success", label: "CLOSED (DEBIT NOTE)" },
	REJECTED: { cls: "badge-error", label: "REJECTED" },
	CANCELLED: { cls: "badge-error", label: "CANCELLED" },
};

function getFormKey() {
	const nfrmno = Number($("#wf-nfrmno").val()) || 28;
	const vorgno = $("#wf-vorgno").val() || "000401";
	const cyear = $("#wf-cyear").val() || "26";
	const cyear2 = $("#wf-cyear2").val() || String(new Date().getFullYear());
	const nrunno = Number($("#wf-nrunno").val()) || 0;
	const wfFormKey = nrunno
		? `${nfrmno}-${vorgno}-${cyear}-${cyear2}-${nrunno}`
		: null;
	return { nfrmno, vorgno, cyear, cyear2, nrunno, wfFormKey };
}

function getEmpno() {
	return ($("#wf-empno").val() || "").trim() || "SYSTEM";
}

function setClaimMode(mode, { resetManualTable = false } = {}) {
	const normalized = mode === "MANUAL" ? "MANUAL" : "PO";
	state.mode = normalized;
	$("#qascl-claim-mode").val(normalized);

	const isManual = normalized === "MANUAL";
	$("#btn-mode-po")
		.toggleClass("btn-primary", !isManual)
		.toggleClass("btn-outline", isManual);
	$("#btn-mode-manual")
		.toggleClass("btn-primary", isManual)
		.toggleClass("btn-outline", !isManual);

	$("#qascl-mode-badge")
		.text(isManual ? "MANUAL MODE" : "PO MODE")
		.toggleClass("badge-secondary", isManual)
		.toggleClass("badge-outline", !isManual);

	$("#qascl-po-mode-section, #qascl-po-items-wrapper").toggleClass("hidden", isManual);
	$("#qascl-manual-mode-section, #qascl-manual-items-wrapper").toggleClass("hidden", !isManual);

	if (isManual && resetManualTable) {
		renderManualItemsTable({
			items: state.claim?.CLAIM_MODE === "MANUAL" ? state.claim.items || [] : [],
			masters: state.masters,
			readonly: Boolean(state.claim && state.claim.STATUS !== "DRAFT"),
			allowBuyerPriceEdit: state.claim?.STATUS === "PENDING_APPROVAL",
		});
	}
}

function renderStatusHeader(claim) {
	if (!claim) {
		$("#qascl-status-badge").html(
			'<span class="badge badge-ghost font-mono font-bold">NEW</span>',
		);
		return;
	}
	const cfg = STATUS_BADGES[claim.STATUS] || {
		cls: "badge-outline",
		label: claim.STATUS,
	};
	$("#qascl-doc-no").text(claim.SCL_NO || "New Claim Slip");
	$("#qascl-status-badge").html(
		`<span class="badge ${cfg.cls} font-mono font-bold">${escapeHtml(cfg.label)}</span>`,
	);
	if (claim.MAIN_CSNUM && claim.MAIN_CSID) {
		const scmBase = (process.env.SCM_URL || "/scm").replace(/\/+$/, "");
		const scmDetailUrl = `${scmBase}/claim/order/detail/${encodeURIComponent(claim.MAIN_CSID)}`;
		$("#qascl-scm-badge")
			.removeClass("hidden")
			.html(
				`<a href="${scmDetailUrl}" target="_blank" class="badge badge-outline font-mono hover:badge-primary">SCM: ${escapeHtml(claim.MAIN_CSNUM)} (#${escapeHtml(claim.MAIN_CSID)}) &nearr;</a>`,
			);
	}
}

function renderVendorResponse(claim) {
	const scm = claim?.scmDetail;
	const vr = scm?.vendorResponse || {};
	const resType = claim?.RESOLUTION_TYPE || vr.resolutionType || "-";
	const replDate = claim?.REPLACEMENT_DUE_DATE || vr.replacementDate;
	const vendorStatus =
		claim?.VENDOR_STATUS ||
		(vr.supplierStatus === 12
			? "ACCEPTED"
			: vr.supplierStatus === 13
				? "REJECTED"
				: null);

	if (vendorStatus) {
		const cls = vendorStatus === "ACCEPTED" ? "badge-success" : "badge-error";
		$("#qascl-vendor-status-badge")
			.attr("class", `badge badge-sm ${cls} font-mono`)
			.text(vendorStatus);
	} else if (claim?.MAIN_CSID) {
		$("#qascl-vendor-status-badge")
			.attr("class", "badge badge-sm badge-info font-mono")
			.text("Waiting Vendor");
	}

	$("#qascl-vr-resolution").text(resType);
	$("#qascl-vr-repl-date").text(
		replDate ? formatDate(replDate, "DD/MM/YYYY") : "-",
	);
	$("#qascl-vr-cause").text(vr.causeTrouble || "-");
	$("#qascl-vr-preventive").text(vr.preventiveMeasures || "-");

	const showDbnBtn = claim?.STATUS === "WAITING_DEBIT_NOTE" && Boolean(claim?.MAIN_CSID);
	$("#qascl-vr-dbn-action").toggleClass("hidden", !showDbnBtn);
	if (showDbnBtn) {
		const formBase = (process.env.FORM_URL || "/form").replace(/\/+$/, "");
		$("#btn-qascl-create-dbn").attr(
			"href",
			`${formBase}/purform/PUR-DBN/form/main?claimSlipId=${encodeURIComponent(claim.MAIN_CSID)}&sclNo=${encodeURIComponent(claim.SCL_NO || "")}`,
		);
	}
}

function renderFlowSummary(claim) {
	const steps = [
		{
			code: "QCR",
			label: "QC Reporter (Create & Submit)",
			done: Boolean(claim && claim.STATUS !== "DRAFT"),
		},
		{
			code: "QCI/QCE",
			label: "QC In-charge / QC Engineer Review",
			done: Boolean(
				claim && !["DRAFT", "PENDING_APPROVAL"].includes(claim.STATUS),
			),
		},
		{
			code: "QCM",
			label: "QC Manager Approval",
			done: Boolean(
				claim && !["DRAFT", "PENDING_APPROVAL"].includes(claim.STATUS),
			),
		},
		{
			code: "PUR",
			label: "Purchaser / Buyer Pricing & Final Approve to SCM",
			done: Boolean(claim?.MAIN_CSID),
		},
	];

	const html = steps
		.map(
			(s) => `
			<div class="flex items-center justify-between p-2.5 border border-base-200 bg-base-50">
				<div class="flex items-center gap-3">
					<span class="font-mono font-bold text-primary w-20">${escapeHtml(s.code)}</span>
					<span>${escapeHtml(s.label)}</span>
				</div>
				<span class="badge badge-sm ${s.done ? "badge-success" : "badge-ghost"} font-mono">
					${s.done ? "Completed" : "Pending"}
				</span>
			</div>
		`,
		)
		.join("");

	$("#qascl-flow-list").html(html);
}

function updateActionPanels(claim) {
	const status = claim?.STATUS || "DRAFT";
	const isEditable = status === "DRAFT";
	const canApprove = status === "PENDING_APPROVAL";
	const isManual = state.mode === "MANUAL";

	$("#qascl-requester-actions").toggleClass("hidden", !isEditable);
	$("#qascl-approver-panel").toggleClass("hidden", !canApprove);

	// Lock mode switcher once claim exists and is no longer DRAFT
	$("#btn-mode-po, #btn-mode-manual").prop("disabled", !isEditable);
	$("#btn-qascl-add-manual-row").toggleClass("hidden", !isEditable);

	// Buyer pricing banner & hint shown for Manual claims during PENDING_APPROVAL
	const showBuyerPricing = isManual && canApprove;
	$("#qascl-buyer-pricing-banner").toggleClass("hidden", !showBuyerPricing);
	$("#qascl-approver-pricing-hint").toggleClass("hidden", !showBuyerPricing);

	$(
		"#qascl-po-search, #btn-qascl-load-po, #qascl-invoice-no, #qascl-manual-vendor, #qascl-manual-po-ref, #qascl-manual-currency, #qascl-manual-invoice-no, #qascl-manual-dept-code, #qascl-amec-opinion, #qascl-remark, #qascl-evidence-files",
	).prop("disabled", !isEditable);
}

async function loadMasters() {
	try {
		const res = await getClaimMasters();
		state.masters = res?.data ?? res ?? state.masters;
		const opinions = state.masters.amecOpinions || [];
		const $sel = $("#qascl-amec-opinion");
		$sel.empty().append('<option value="">-- Select AMEC Opinion --</option>');
		for (const op of opinions) {
			const val = op.description || op.code;
			$sel.append(
				`<option value="${escapeHtml(val)}">${escapeHtml(val)}</option>`,
			);
		}
		await setSelect2({ element: "#qascl-amec-opinion" });
	} catch (err) {
		console.warn("Unable to load SCM claim masters:", err);
	}
}

async function loadVendorSuggestions() {
	try {
		const res = await searchVendors("");
		const rows = Array.isArray(res?.data)
			? res.data
			: Array.isArray(res)
				? res
				: [];
		const $dl = $("#qascl-vendor-datalist").empty();
		for (const v of rows) {
			const code = v.VND_CODE || v.VENDCODE || v.VENDORCODE || "";
			const name = v.VND_NAME || v.VENDNAME || "";
			if (!code) continue;
			$dl.append(
				`<option value="${escapeHtml(code)}">${escapeHtml(name ? `${code} - ${name}` : code)}</option>`,
			);
		}
	} catch {
		// Optional suggestion list; user can type Vendor Code directly
	}
}

async function loadPoAndReceivings(idOrPoNo, existingItems = [], readonly = false) {
	if (!idOrPoNo) return;
	showLoader(true);
	try {
		const [orderRes, recRes] = await Promise.all([
			getOrderDetail(idOrPoNo).catch(() => null),
			getOrderReceivings(idOrPoNo),
		]);
		const order = orderRes?.data ?? orderRes;
		const rec = recRes?.data ?? recRes;

		state.poOrder = order;
		state.receivings = rec;

		const ordId = rec?.ordId || order?.id || "";
		const poNo = rec?.poNo || order?.poNo || idOrPoNo;
		const vendorCode =
			order?.vendorCode || order?.VENDORCODE || state.claim?.VENDOR_CODE || "-";
		const deptCode =
			rec?.transactions?.[0]?.DEPT_CODE || state.claim?.DEPT_CODE || "";

		$("#qascl-ord-id").val(ordId);
		$("#qascl-po-no").val(poNo);
		$("#qascl-po-search").val(poNo);
		$("#qascl-po-no-display").text(poNo);
		$("#qascl-vendor-code").val(vendorCode);
		$("#qascl-vendor-display").text(vendorCode);
		$("#qascl-dept-code").val(deptCode);
		$("#qascl-dept-display").text(deptCode || "-");

		if (!$("#qascl-invoice-no").val() && rec?.transactions?.[0]?.INVOICE_NO) {
			$("#qascl-invoice-no").val(rec.transactions[0].INVOICE_NO);
		}

		// Merge unitPrice from order items into receiving lines
		const priceMap = new Map(
			(order?.items || order?.details || []).map((d) => [
				Number(d.id ?? d.ORDD_ID),
				Number(d.unitPrice ?? d.price ?? d.ORDD_PRICE ?? 0),
			]),
		);
		const lines = (rec?.lines || []).map((l) => ({
			...l,
			unitPrice: priceMap.get(Number(l.orddId)) ?? 0,
		}));

		await renderItemsTable({
			lines,
			existingItems,
			masters: state.masters,
			readonly,
		});
	} catch (err) {
		showErrorMessage(err?.message || "Failed to load PO & receiving data.");
	} finally {
		showLoader(false);
	}
}

async function hydrateExistingClaim(claim) {
	state.claim = claim;
	const mode = claim.CLAIM_MODE === "MANUAL" || !claim.ORD_ID ? "MANUAL" : "PO";
	setClaimMode(mode);

	$("#qascl-claim-id").val(claim.ID);
	$("#qascl-remark").val(claim.REMARK || "");
	if (claim.AMEC_OPINION) {
		$("#qascl-amec-opinion").val(claim.AMEC_OPINION).trigger("change");
	}

	renderStatusHeader(claim);
	renderVendorResponse(claim);
	renderFlowSummary(claim);
	updateActionPanels(claim);

	const readonly = claim.STATUS !== "DRAFT";
	if (mode === "MANUAL") {
		$("#qascl-manual-vendor").val(claim.VENDOR_CODE || "");
		$("#qascl-manual-po-ref").val(claim.PO_NO || "");
		$("#qascl-manual-invoice-no").val(claim.INVOICE_NO || "");
		$("#qascl-manual-dept-code").val(claim.DEPT_CODE || "");
		const cur = claim.items?.find((i) => i.CURRENCY)?.CURRENCY || "THB";
		$("#qascl-manual-currency").val(cur);

		renderManualItemsTable({
			items: claim.items || [],
			masters: state.masters,
			readonly,
			allowBuyerPriceEdit: claim.STATUS === "PENDING_APPROVAL",
		});
	} else {
		$("#qascl-invoice-no").val(claim.INVOICE_NO || "");
		await loadPoAndReceivings(
			claim.ORD_ID || claim.PO_NO,
			claim.items || [],
			readonly,
		);
	}
}

async function handleSave(targetStatus) {
	const isManual = state.mode === "MANUAL";
	const amecOpinion = $("#qascl-amec-opinion").val() || "";

	if (targetStatus === "PENDING_APPROVAL" && !amecOpinion) {
		showMessage("Please select an AMEC Opinion before submitting.", "warning");
		return;
	}

	const fk = getFormKey();
	let payload;

	if (isManual) {
		const vendorCode = ($("#qascl-manual-vendor").val() || "").trim();
		if (!vendorCode) {
			showMessage("กรุณาระบุ Vendor Code สำหรับ Manual Claim", "warning");
			return;
		}
		const { items, errors } = collectAndValidateManualItems();
		if (errors.length) {
			showMessage(errors.join("\n"), "warning");
			return;
		}
		payload = {
			id: Number($("#qascl-claim-id").val()) || undefined,
			nfrmno: fk.nfrmno,
			vorgno: fk.vorgno,
			cyear: fk.cyear,
			cyear2: fk.cyear2,
			nrunno: fk.nrunno || undefined,
			wfFormKey: fk.wfFormKey || undefined,
			claimMode: "MANUAL",
			ordId: null,
			poNo: ($("#qascl-manual-po-ref").val() || "").trim() || null,
			vendorCode,
			currency: $("#qascl-manual-currency").val() || "THB",
			invoiceNo: ($("#qascl-manual-invoice-no").val() || "").trim() || undefined,
			deptCode: ($("#qascl-manual-dept-code").val() || "").trim() || undefined,
			status: targetStatus,
			amecOpinion: amecOpinion || undefined,
			remark: ($("#qascl-remark").val() || "").trim() || undefined,
			requesterEmpno: getEmpno(),
			items,
		};
	} else {
		const ordId = Number($("#qascl-ord-id").val());
		const poNo = ($("#qascl-po-no").val() || "").trim();
		const vendorCode = ($("#qascl-vendor-code").val() || "").trim() || "UNKNOWN";

		if (!ordId || !poNo) {
			showMessage("Please load a valid Purchase Order first.", "warning");
			return;
		}
		const { items, errors } = collectAndValidateItems();
		if (errors.length) {
			showMessage(errors.join("\n"), "warning");
			return;
		}
		payload = {
			id: Number($("#qascl-claim-id").val()) || undefined,
			nfrmno: fk.nfrmno,
			vorgno: fk.vorgno,
			cyear: fk.cyear,
			cyear2: fk.cyear2,
			nrunno: fk.nrunno || undefined,
			wfFormKey: fk.wfFormKey || undefined,
			claimMode: "PO",
			ordId,
			poNo,
			vendorCode,
			invoiceNo: ($("#qascl-invoice-no").val() || "").trim() || undefined,
			deptCode: ($("#qascl-dept-code").val() || "").trim() || undefined,
			status: targetStatus,
			amecOpinion: amecOpinion || undefined,
			remark: ($("#qascl-remark").val() || "").trim() || undefined,
			requesterEmpno: getEmpno(),
			items,
		};
	}

	showLoader(true);
	try {
		const saved = await saveClaimSlip(payload);
		await hydrateExistingClaim(saved?.data ?? saved);
		showMessage(
			targetStatus === "DRAFT"
				? "QA-SCL draft saved."
				: "QA-SCL submitted for approval.",
			"success",
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to save QA-SCL.");
	} finally {
		showLoader(false);
	}
}

async function handleSaveBuyerPrices() {
	const claimId = Number($("#qascl-claim-id").val());
	if (!claimId) return;

	const { itemPrices, errors } = collectBuyerItemPrices();
	if (errors.length) {
		showMessage(errors.join("\n"), "warning");
		return;
	}
	if (!itemPrices.length) {
		showMessage("กรุณากรอกราคาต่อหน่วยอย่างน้อย 1 รายการก่อนบันทึก", "warning");
		return;
	}

	showLoader(true);
	try {
		const updated = await updateClaimPricing(claimId, {
			actorEmpNo: getEmpno(),
			items: itemPrices,
		});
		await hydrateExistingClaim(updated?.data ?? updated);
		showMessage("บันทึกราคาโดย Buyer เรียบร้อยแล้ว", "success");
	} catch (err) {
		showErrorMessage(err?.message || "Failed to save Buyer prices.");
	} finally {
		showLoader(false);
	}
}

async function handleFlowDecision(action) {
	const claimId = Number($("#qascl-claim-id").val());
	if (!claimId) return;

	const remark = ($("#qascl-approver-remark").val() || "").trim();
	if ((action === "REJECTED" || action === "RETURNED") && !remark) {
		showMessage("Please enter a remark before returning or rejecting.", "warning");
		return;
	}

	let itemPrices;
	if (action === "APPROVED" && state.mode === "MANUAL") {
		const collected = collectBuyerItemPrices();
		if (collected.errors.length) {
			showMessage(collected.errors.join("\n"), "warning");
			return;
		}
		if (collected.itemPrices.length) {
			itemPrices = collected.itemPrices;
		}
	}

	const confirmTitle =
		action === "APPROVED"
			? "Final Approve & Publish this QA-SCL to SCM Vendor Portal?"
			: `Confirm ${action} for this QA-SCL?`;
	const confirmed = await showConfirm(confirmTitle, "");
	if (!confirmed) return;

	showLoader(true);
	try {
		await triggerClaimFlowHook({
			claimSlipId: claimId,
			action,
			actorEmpNo: getEmpno(),
			remark: remark || undefined,
			itemPrices,
			attachments: state.selectedFiles,
		});
		const refreshed = await getClaimById(claimId);
		await hydrateExistingClaim(refreshed?.data ?? refreshed);
		showMessage(
			action === "APPROVED"
				? state.mode === "MANUAL"
					? "Manual QA-SCL approved and published to SCM."
					: "QA-SCL approved, published to SCM, and PO NetGoodQty updated."
				: `QA-SCL marked as ${action}.`,
			"success",
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to process approval action.");
	} finally {
		showLoader(false);
	}
}

function bindEvents() {
	$("#btn-mode-po").on("click", () => setClaimMode("PO"));
	$("#btn-mode-manual").on("click", () =>
		setClaimMode("MANUAL", {
			resetManualTable: $("#qascl-manual-items-tbody tr").length === 0,
		}),
	);

	$("#btn-qascl-load-po").on("click", () => {
		const q = ($("#qascl-po-search").val() || "").trim();
		if (!q) {
			showMessage("Please enter a PO Number or Order ID.", "warning");
			return;
		}
		loadPoAndReceivings(q, [], false);
	});

	$("#qascl-items-tbody").on(
		"change input",
		".qascl-line-check, .qascl-reject-qty",
		(e) => {
			const $tr = $(e.currentTarget).closest("tr");
			if ($(e.currentTarget).hasClass("qascl-reject-qty")) {
				const val = Number($(e.currentTarget).val() || 0);
				if (val > 0) $tr.find(".qascl-line-check").prop("checked", true);
			}
			updateSelectedCounter();
		},
	);

	// Manual Mode table events
	$("#btn-qascl-add-manual-row").on("click", () => {
		appendManualItemRow(state.masters);
	});

	$("#qascl-manual-items-tbody").on("click", ".btn-qascl-del-manual-row", (e) => {
		const $rows = $("#qascl-manual-items-tbody tr.qascl-manual-row");
		if ($rows.length <= 1) {
			showMessage("ต้องมีรายการอย่างน้อย 1 แถว", "warning");
			return;
		}
		$(e.currentTarget).closest("tr").remove();
		reindexManualRows();
		updateManualTotals();
	});

	$("#qascl-manual-items-tbody").on(
		"input change",
		".qascl-m-qty, .qascl-m-price",
		() => updateManualTotals(),
	);

	$("#qascl-manual-items-tbody").on("change", ".qascl-m-category", (e) => {
		const $tr = $(e.currentTarget).closest("tr");
		const cat = $(e.currentTarget).val();
		const $unit = $tr.find(".qascl-m-unit");
		if (["HRS", "JOB", "PCS", ""].includes(($unit.val() || "").trim())) {
			$unit.val(cat === "LABOR" ? "HRS" : cat === "ASSEMBLY_PART" ? "PCS" : "JOB");
		}
	});

	$("#qascl-manual-currency").on("change", () => updateManualTotals());

	$("#qascl-evidence-files").on("change", (e) => {
		const files = Array.from(e.target.files || []);
		state.selectedFiles = files.map((f) => ({
			fileName: `${Date.now()}_${f.name}`,
			originalName: f.name,
			fileSize: `${Math.max(1, Math.round(f.size / 1024))} KB`,
			fileType: f.type || "application/octet-stream",
		}));
		const html = state.selectedFiles
			.map(
				(f) =>
					`<div class="flex items-center justify-between px-2 py-1 bg-base-200 font-mono text-xs">
						<span>${escapeHtml(f.originalName)}</span>
						<span class="opacity-70">${escapeHtml(f.fileSize)}</span>
					</div>`,
			)
			.join("");
		$("#qascl-file-list").html(html);
	});

	$("#btn-qascl-draft").on("click", () => handleSave("DRAFT"));
	$("#btn-qascl-submit").on("click", () => handleSave("PENDING_APPROVAL"));
	$("#btn-qascl-save-prices").on("click", () => handleSaveBuyerPrices());
	$("#btn-qascl-approve").on("click", () => handleFlowDecision("APPROVED"));
	$("#btn-qascl-return").on("click", () => handleFlowDecision("RETURNED"));
	$("#btn-qascl-reject").on("click", () => handleFlowDecision("REJECTED"));
}

async function init() {
	bindEvents();
	await Promise.all([loadMasters(), loadVendorSuggestions()]);

	const initClaimId = ($("#qascl-init-claim-id").val() || "").trim();
	const fk = getFormKey();

	let existing = null;
	if (initClaimId) {
		existing = await getClaimById(initClaimId).catch(() => null);
	} else if (fk.wfFormKey) {
		existing = await getClaimByFormKey(fk.wfFormKey).catch(() => null);
	}

	const claimData = existing?.data ?? existing;
	if (claimData && claimData.ID) {
		await hydrateExistingClaim(claimData);
		return;
	}

	const initMode = ($("#qascl-init-mode").val() || "").trim().toUpperCase();
	if (initMode === "MANUAL") {
		setClaimMode("MANUAL", { resetManualTable: true });
	} else {
		setClaimMode("PO");
	}

	renderStatusHeader(null);
	renderFlowSummary(null);
	updateActionPanels(null);

	if (state.mode === "PO") {
		const initPo = (
			$("#qascl-init-ord-id").val() ||
			$("#qascl-init-po-no").val() ||
			""
		).trim();
		if (initPo) {
			await loadPoAndReceivings(initPo, [], false);
		}
	}
}

$(document).ready(init);

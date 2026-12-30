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
	triggerClaimFlowHook,
} from "./data";
import {
	collectAndValidateItems,
	escapeHtml,
	renderItemsTable,
	updateSelectedCounter,
} from "./items";

select2();

const state = {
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

function renderStatusHeader(claim) {
	if (!claim) {
		$("#qcscl-status-badge").html(
			'<span class="badge badge-ghost font-mono font-bold">NEW</span>',
		);
		return;
	}
	const cfg = STATUS_BADGES[claim.STATUS] || {
		cls: "badge-outline",
		label: claim.STATUS,
	};
	$("#qcscl-doc-no").text(claim.SCL_NO || "New Claim Slip");
	$("#qcscl-status-badge").html(
		`<span class="badge ${cfg.cls} font-mono font-bold">${escapeHtml(cfg.label)}</span>`,
	);
	if (claim.MAIN_CSNUM) {
		$("#qcscl-scm-badge")
			.removeClass("hidden")
			.html(
				`<span class="badge badge-outline font-mono">SCM: ${escapeHtml(claim.MAIN_CSNUM)} (#${escapeHtml(claim.MAIN_CSID)})</span>`,
			);
	}
}

function renderVendorResponse(claim) {
	const scm = claim?.scmDetail;
	const vr = scm?.vendorResponse || {};
	const resType = claim?.RESOLUTION_TYPE || vr.resolutionType || "-";
	const replDate = claim?.REPLACEMENT_DUE_DATE || vr.replacementDate;
	const vendorStatus = claim?.VENDOR_STATUS || (vr.supplierStatus === 12 ? "ACCEPTED" : vr.supplierStatus === 13 ? "REJECTED" : null);

	if (vendorStatus) {
		const cls = vendorStatus === "ACCEPTED" ? "badge-success" : "badge-error";
		$("#qcscl-vendor-status-badge")
			.attr("class", `badge badge-sm ${cls} font-mono`)
			.text(vendorStatus);
	} else if (claim?.MAIN_CSID) {
		$("#qcscl-vendor-status-badge")
			.attr("class", "badge badge-sm badge-info font-mono")
			.text("Waiting Vendor");
	}

	$("#qcscl-vr-resolution").text(resType);
	$("#qcscl-vr-repl-date").text(replDate ? formatDate(replDate, "DD/MM/YYYY") : "-");
	$("#qcscl-vr-cause").text(vr.causeTrouble || "-");
	$("#qcscl-vr-preventive").text(vr.preventiveMeasures || "-");
}

function renderFlowSummary(claim) {
	const steps = [
		{ code: "QCR", label: "QC Reporter (Create & Submit)", done: Boolean(claim && claim.STATUS !== "DRAFT") },
		{ code: "QCI/QCE", label: "QC In-charge / QC Engineer Review", done: Boolean(claim && !["DRAFT", "PENDING_APPROVAL"].includes(claim.STATUS)) },
		{ code: "QCM", label: "QC Manager Approval", done: Boolean(claim && !["DRAFT", "PENDING_APPROVAL"].includes(claim.STATUS)) },
		{ code: "PUR", label: "Purchaser Final Approve & Publish to SCM", done: Boolean(claim?.MAIN_CSID) },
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

	$("#qcscl-flow-list").html(html);
}

function updateActionPanels(claim) {
	const status = claim?.STATUS || "DRAFT";
	const isEditable = status === "DRAFT";
	const canApprove = status === "PENDING_APPROVAL";

	$("#qcscl-requester-actions").toggleClass("hidden", !isEditable);
	$("#qcscl-approver-panel").toggleClass("hidden", !canApprove);
	$("#qcscl-po-search, #btn-qcscl-load-po, #qcscl-invoice-no, #qcscl-amec-opinion, #qcscl-remark, #qcscl-evidence-files")
		.prop("disabled", !isEditable);
}

async function loadMasters() {
	try {
		const res = await getClaimMasters();
		state.masters = res?.data ?? res ?? state.masters;
		const opinions = state.masters.amecOpinions || [];
		const $sel = $("#qcscl-amec-opinion");
		$sel.empty().append('<option value="">-- Select AMEC Opinion --</option>');
		for (const op of opinions) {
			const val = op.description || op.code;
			$sel.append(`<option value="${escapeHtml(val)}">${escapeHtml(val)}</option>`);
		}
		await setSelect2({ element: "#qcscl-amec-opinion" });
	} catch (err) {
		console.warn("Unable to load SCM claim masters:", err);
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
		const vendorCode = order?.vendorCode || order?.VENDORCODE || state.claim?.VENDOR_CODE || "-";
		const deptCode = rec?.transactions?.[0]?.DEPT_CODE || state.claim?.DEPT_CODE || "";

		$("#qcscl-ord-id").val(ordId);
		$("#qcscl-po-no").val(poNo);
		$("#qcscl-po-search").val(poNo);
		$("#qcscl-po-no-display").text(poNo);
		$("#qcscl-vendor-code").val(vendorCode);
		$("#qcscl-vendor-display").text(vendorCode);
		$("#qcscl-dept-code").val(deptCode);
		$("#qcscl-dept-display").text(deptCode || "-");

		if (!$("#qcscl-invoice-no").val() && rec?.transactions?.[0]?.INVOICE_NO) {
			$("#qcscl-invoice-no").val(rec.transactions[0].INVOICE_NO);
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
	$("#qcscl-claim-id").val(claim.ID);
	$("#qcscl-invoice-no").val(claim.INVOICE_NO || "");
	$("#qcscl-remark").val(claim.REMARK || "");
	if (claim.AMEC_OPINION) {
		$("#qcscl-amec-opinion").val(claim.AMEC_OPINION).trigger("change");
	}
	renderStatusHeader(claim);
	renderVendorResponse(claim);
	renderFlowSummary(claim);
	updateActionPanels(claim);

	const readonly = claim.STATUS !== "DRAFT";
	await loadPoAndReceivings(claim.ORD_ID || claim.PO_NO, claim.items || [], readonly);
}

async function handleSave(targetStatus) {
	const ordId = Number($("#qcscl-ord-id").val());
	const poNo = ($("#qcscl-po-no").val() || "").trim();
	const vendorCode = ($("#qcscl-vendor-code").val() || "").trim() || "UNKNOWN";
	const amecOpinion = $("#qcscl-amec-opinion").val() || "";

	if (!ordId || !poNo) {
		showMessage("Please load a valid Purchase Order first.", "warning");
		return;
	}
	if (targetStatus === "PENDING_APPROVAL" && !amecOpinion) {
		showMessage("Please select an AMEC Opinion before submitting.", "warning");
		return;
	}

	const { items, errors } = collectAndValidateItems();
	if (errors.length) {
		showMessage(errors.join("\n"), "warning");
		return;
	}

	const fk = getFormKey();
	const payload = {
		id: Number($("#qcscl-claim-id").val()) || undefined,
		nfrmno: fk.nfrmno,
		vorgno: fk.vorgno,
		cyear: fk.cyear,
		cyear2: fk.cyear2,
		nrunno: fk.nrunno || undefined,
		wfFormKey: fk.wfFormKey || undefined,
		ordId,
		poNo,
		vendorCode,
		invoiceNo: ($("#qcscl-invoice-no").val() || "").trim() || undefined,
		deptCode: ($("#qcscl-dept-code").val() || "").trim() || undefined,
		status: targetStatus,
		amecOpinion: amecOpinion || undefined,
		remark: ($("#qcscl-remark").val() || "").trim() || undefined,
		requesterEmpno: getEmpno(),
		items,
	};

	showLoader(true);
	try {
		const saved = await saveClaimSlip(payload);
		await hydrateExistingClaim(saved?.data ?? saved);
		showMessage(
			targetStatus === "DRAFT"
				? "QC-SCL draft saved."
				: "QC-SCL submitted for approval.",
			"success",
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to save QC-SCL.");
	} finally {
		showLoader(false);
	}
}

async function handleFlowDecision(action) {
	const claimId = Number($("#qcscl-claim-id").val());
	if (!claimId) return;

	const remark = ($("#qcscl-approver-remark").val() || "").trim();
	if ((action === "REJECTED" || action === "RETURNED") && !remark) {
		showMessage("Please enter a remark before returning or rejecting.", "warning");
		return;
	}

	const confirmTitle =
		action === "APPROVED"
			? "Final Approve & Publish this QC-SCL to SCM Vendor Portal?"
			: `Confirm ${action} for this QC-SCL?`;
	const confirmed = await showConfirm(confirmTitle, "");
	if (!confirmed) return;

	showLoader(true);
	try {
		await triggerClaimFlowHook({
			claimSlipId: claimId,
			action,
			actorEmpNo: getEmpno(),
			remark: remark || undefined,
			attachments: state.selectedFiles,
		});
		const refreshed = await getClaimById(claimId);
		await hydrateExistingClaim(refreshed?.data ?? refreshed);
		showMessage(
			action === "APPROVED"
				? "QC-SCL approved, published to SCM, and PO NetGoodQty updated."
				: `QC-SCL marked as ${action}.`,
			"success",
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to process approval action.");
	} finally {
		showLoader(false);
	}
}

function bindEvents() {
	$("#btn-qcscl-load-po").on("click", () => {
		const q = ($("#qcscl-po-search").val() || "").trim();
		if (!q) {
			showMessage("Please enter a PO Number or Order ID.", "warning");
			return;
		}
		loadPoAndReceivings(q, [], false);
	});

	$("#qcscl-items-tbody").on("change input", ".qcscl-line-check, .qcscl-reject-qty", (e) => {
		const $tr = $(e.currentTarget).closest("tr");
		if ($(e.currentTarget).hasClass("qcscl-reject-qty")) {
			const val = Number($(e.currentTarget).val() || 0);
			if (val > 0) $tr.find(".qcscl-line-check").prop("checked", true);
		}
		updateSelectedCounter();
	});

	$("#qcscl-evidence-files").on("change", (e) => {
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
		$("#qcscl-file-list").html(html);
	});

	$("#btn-qcscl-draft").on("click", () => handleSave("DRAFT"));
	$("#btn-qcscl-submit").on("click", () => handleSave("PENDING_APPROVAL"));
	$("#btn-qcscl-approve").on("click", () => handleFlowDecision("APPROVED"));
	$("#btn-qcscl-return").on("click", () => handleFlowDecision("RETURNED"));
	$("#btn-qcscl-reject").on("click", () => handleFlowDecision("REJECTED"));
}

async function init() {
	bindEvents();
	await loadMasters();

	const initClaimId = ($("#qcscl-init-claim-id").val() || "").trim();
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

	renderStatusHeader(null);
	renderFlowSummary(null);
	updateActionPanels(null);

	const initPo = ($("#qcscl-init-ord-id").val() || $("#qcscl-init-po-no").val() || "").trim();
	if (initPo) {
		await loadPoAndReceivings(initPo, [], false);
	}
}

$(document).ready(init);

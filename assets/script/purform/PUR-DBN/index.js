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
	getDebitNoteByFormKey,
	getDebitNoteById,
	getPrefillByClaimId,
	getPrefillBySclNo,
	saveDebitNote,
	searchClaims,
	triggerDebitNoteFlowHook,
} from "./data";
import {
	collectAndValidateItems,
	escapeHtml,
	recalculateTotals,
	renderDebitNoteItems,
} from "./items";

select2();

const state = {
	debitNote: null,
	prefill: null,
	selectedFiles: [],
};

const STATUS_BADGES = {
	DRAFT: { cls: "badge-ghost", label: "DRAFT" },
	PENDING_APPROVAL: { cls: "badge-warning", label: "PENDING APPROVAL" },
	APPROVED: { cls: "badge-info", label: "APPROVED" },
	COMPLETED: { cls: "badge-success", label: "COMPLETED" },
	REJECTED: { cls: "badge-error", label: "REJECTED" },
	CANCELLED: { cls: "badge-error", label: "CANCELLED" },
	SYNC_FAILED: { cls: "badge-error", label: "SYNC FAILED" },
};

function getFormKey() {
	const nfrmno = Number($("#wf-nfrmno").val()) || 29;
	const vorgno = $("#wf-vorgno").val() || "090601";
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

function renderStatusHeader(dbn) {
	if (!dbn) {
		$("#purdbn-status-badge").html(
			'<span class="badge badge-ghost font-mono font-bold">NEW</span>',
		);
		return;
	}
	const cfg = STATUS_BADGES[dbn.STATUS] || {
		cls: "badge-outline",
		label: dbn.STATUS,
	};
	$("#purdbn-doc-no").text(dbn.DBN_NO || "New Debit Note");
	$("#purdbn-status-badge").html(
		`<span class="badge ${cfg.cls} font-mono font-bold">${escapeHtml(cfg.label)}</span>`,
	);
	if (dbn.SCL_NO) {
		$("#purdbn-scl-badge")
			.removeClass("hidden")
			.html(
				`<span class="badge badge-outline font-mono">SCL: ${escapeHtml(dbn.SCL_NO)}</span>`,
			);
	}
}

function renderAccVerification(dbn) {
	const fmtDt = (val) => (val ? formatDate(val, "DD/MM/YYYY HH:mm") : "-");
	$("#purdbn-po-adjusted-at").text(fmtDt(dbn?.PO_ADJUSTED_AT));
	$("#purdbn-acc-notified-at").text(fmtDt(dbn?.ACC_NOTIFIED_AT));
	$("#purdbn-approved-by").text(dbn?.APPROVED_BY || "-");
	$("#purdbn-approved-at").text(fmtDt(dbn?.APPROVED_AT));

	if (dbn?.STATUS === "COMPLETED" && dbn?.ACC_NOTIFIED_AT) {
		$("#purdbn-acc-status-badge")
			.attr("class", "badge badge-sm badge-success font-mono")
			.text("ACC Notified & PO Adjusted");
	} else if (dbn?.STATUS === "PENDING_APPROVAL") {
		$("#purdbn-acc-status-badge")
			.attr("class", "badge badge-sm badge-warning font-mono")
			.text("Pending ACC Verification");
	} else if (dbn?.STATUS === "SYNC_FAILED") {
		$("#purdbn-acc-status-badge")
			.attr("class", "badge badge-sm badge-error font-mono")
			.text("Sync Failed");
	} else {
		$("#purdbn-acc-status-badge")
			.attr("class", "badge badge-sm badge-ghost font-mono")
			.text("Pending");
	}
}

function renderFlowSummary(dbn) {
	const status = dbn?.STATUS || "DRAFT";
	const submitted = Boolean(dbn && status !== "DRAFT");
	const completed = status === "COMPLETED";

	const steps = [
		{ code: "PUR", label: "Purchaser (Create & Submit PUR-DBN)", done: submitted },
		{ code: "PUR SEM (06)", label: "Purchasing Section Manager Approval", done: completed },
		{ code: "PUR DEM (04)", label: "Purchasing Dept Manager Approval", done: completed },
		{
			code: "ACC (21)",
			label: "Accounting Verification, PO Qty Adjustment & Auto-Close",
			done: Boolean(dbn?.ACC_NOTIFIED_AT),
		},
	];

	const html = steps
		.map(
			(s) => `
			<div class="flex items-center justify-between p-2.5 border border-base-200 bg-base-50">
				<div class="flex items-center gap-3">
					<span class="font-mono font-bold text-primary w-28">${escapeHtml(s.code)}</span>
					<span>${escapeHtml(s.label)}</span>
				</div>
				<span class="badge badge-sm ${s.done ? "badge-success" : "badge-ghost"} font-mono">
					${s.done ? "Completed" : "Pending"}
				</span>
			</div>
		`,
		)
		.join("");

	$("#purdbn-flow-list").html(html);
}

function updateActionPanels(dbn) {
	const status = dbn?.STATUS || "DRAFT";
	const isEditable = status === "DRAFT";
	const canApprove =
		status === "PENDING_APPROVAL" || status === "SYNC_FAILED";

	$("#purdbn-requester-actions").toggleClass("hidden", !isEditable);
	$("#purdbn-approver-panel").toggleClass("hidden", !canApprove);
	$(
		"#purdbn-scl-search, #btn-purdbn-load-claim, #purdbn-invoice-no, #purdbn-vendor-cn-no, #purdbn-vat-rate, #purdbn-reason, #purdbn-attachments",
	).prop("disabled", !isEditable);
}

async function applyPrefill(prefill) {
	state.prefill = prefill;
	$("#purdbn-claim-slip-id").val(prefill.claimSlipId || "");
	$("#purdbn-main-csid").val(prefill.mainCsId || "");
	$("#purdbn-ord-id").val(prefill.ordId || "");
	$("#purdbn-po-no").val(prefill.poNo || "");
	$("#purdbn-vendor-code").val(prefill.vendorCode || "");
	$("#purdbn-currency").val(prefill.currency || "THB");

	$("#purdbn-scl-search").val(prefill.sclNo || "");
	$("#purdbn-invoice-no").val(prefill.invoiceNo || "");
	$("#purdbn-po-no-display").text(prefill.poNo || "-");
	$("#purdbn-vendor-display").text(prefill.vendorCode || "-");
	$("#purdbn-currency-display").text(prefill.currency || "THB");
	$("#purdbn-claim-status-display").text(prefill.claimStatus || "-");

	renderDebitNoteItems({ items: prefill.items || [], readonly: false });
}

async function loadPrefillFromClaim({ claimSlipId, sclNo, mainCsId }) {
	const vatRate = Number($("#purdbn-vat-rate").val() || 7);
	showLoader(true);
	try {
		let res = null;
		if (claimSlipId) {
			res = await getPrefillByClaimId(claimSlipId, vatRate);
		} else if (sclNo) {
			res = await getPrefillBySclNo(sclNo, vatRate);
		} else if (mainCsId) {
			const searchRes = await searchClaims({ keyword: String(mainCsId), limit: 20 });
			const rows = searchRes?.data ?? [];
			const matched = rows.find((c) => Number(c.MAIN_CSID) === Number(mainCsId));
			if (!matched) {
				showErrorMessage(`QC-SCL not found for SCM Claim #${mainCsId}`);
				return;
			}
			res = await getPrefillByClaimId(matched.ID, vatRate);
		}

		const prefill = res?.data ?? res;
		if (!prefill) {
			showErrorMessage("QC Claim Slip not found.");
			return;
		}
		await applyPrefill(prefill);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to load QC Claim Slip prefill data.");
	} finally {
		showLoader(false);
	}
}

function hydrateExistingDebitNote(dbn) {
	state.debitNote = dbn;
	$("#purdbn-id").val(dbn.ID);
	$("#purdbn-claim-slip-id").val(dbn.CLAIM_SLIP_ID || "");
	$("#purdbn-main-csid").val(dbn.MAIN_CSID || "");
	$("#purdbn-ord-id").val(dbn.ORD_ID || "");
	$("#purdbn-po-no").val(dbn.PO_NO || "");
	$("#purdbn-vendor-code").val(dbn.VENDOR_CODE || "");
	$("#purdbn-currency").val(dbn.CURRENCY || "THB");

	$("#purdbn-scl-search").val(dbn.SCL_NO || "");
	$("#purdbn-invoice-no").val(dbn.INVOICE_NO || "");
	$("#purdbn-vendor-cn-no").val(dbn.VENDOR_CN_NO || "");
	$("#purdbn-vat-rate").val(String(Number(dbn.VAT_RATE || 0))).trigger("change");
	$("#purdbn-reason").val(dbn.REASON || "");

	$("#purdbn-po-no-display").text(dbn.PO_NO || "-");
	$("#purdbn-vendor-display").text(dbn.VENDOR_CODE || "-");
	$("#purdbn-currency-display").text(dbn.CURRENCY || "THB");
	$("#purdbn-claim-status-display").text(
		dbn.STATUS === "COMPLETED" ? "CLOSED_BY_DEBIT_NOTE" : "WAITING_DEBIT_NOTE",
	);

	const readonly = dbn.STATUS !== "DRAFT";
	renderDebitNoteItems({ items: dbn.items || [], readonly });
	renderStatusHeader(dbn);
	renderAccVerification(dbn);
	renderFlowSummary(dbn);
	updateActionPanels(dbn);
}

async function handleSave(targetStatus) {
	const ordId = Number($("#purdbn-ord-id").val());
	const poNo = ($("#purdbn-po-no").val() || "").trim();
	const sclNo = ($("#purdbn-scl-search").val() || "").trim();
	const vendorCode = ($("#purdbn-vendor-code").val() || "").trim();

	if (!sclNo || !ordId || !poNo) {
		showErrorMessage("Please load a valid QC Claim Slip (QC-SCL) first.");
		return;
	}

	const { items, errors } = collectAndValidateItems();
	if (errors.length) {
		showErrorMessage(errors.join("\n"));
		return;
	}

	const formKey = getFormKey();
	const payload = {
		id: Number($("#purdbn-id").val()) || undefined,
		nfrmno: formKey.nfrmno,
		vorgno: formKey.vorgno,
		cyear: formKey.cyear,
		cyear2: formKey.cyear2,
		nrunno: formKey.nrunno || undefined,
		wfFormKey: formKey.wfFormKey || undefined,
		claimSlipId: Number($("#purdbn-claim-slip-id").val()) || undefined,
		sclNo,
		mainCsId: Number($("#purdbn-main-csid").val()) || undefined,
		ordId,
		poNo,
		vendorCode: vendorCode || "UNKNOWN",
		invoiceNo: ($("#purdbn-invoice-no").val() || "").trim() || undefined,
		vendorCnNo: ($("#purdbn-vendor-cn-no").val() || "").trim() || undefined,
		currency: ($("#purdbn-currency").val() || "THB").trim(),
		vatRate: Number($("#purdbn-vat-rate").val() || 0),
		status: targetStatus,
		reason: ($("#purdbn-reason").val() || "").trim() || undefined,
		requesterEmpno: getEmpno(),
		items,
	};

	showLoader(true);
	try {
		const res = await saveDebitNote(payload);
		const saved = res?.data ?? res;
		hydrateExistingDebitNote(saved);
		showMessage(
			targetStatus === "DRAFT"
				? `Saved PUR-DBN draft (${saved.DBN_NO})`
				: `Submitted PUR-DBN (${saved.DBN_NO}) for approval`,
			"success",
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to save PUR-DBN.");
	} finally {
		showLoader(false);
	}
}

async function handleDecision(action) {
	const debitNoteId = Number($("#purdbn-id").val());
	if (!debitNoteId) {
		showErrorMessage("No PUR-DBN document loaded.");
		return;
	}

	const remark = ($("#purdbn-approver-remark").val() || "").trim();
	if ((action === "RETURNED" || action === "REJECTED") && !remark) {
		showErrorMessage("Please enter a remark before returning or rejecting.");
		return;
	}

	const confirmMsg =
		action === "APPROVED"
			? "Confirm Final Approval? This will reduce PO quantity in SCM, close QC-SCL, notify Accounting (ACC), and auto-close the PO if 100% fulfilled."
			: `Confirm action: ${action}?`;

	const confirmed = await showConfirm({
		title: "Confirm Decision",
		text: confirmMsg,
	});
	if (!confirmed) return;

	showLoader(true);
	try {
		await triggerDebitNoteFlowHook({
			debitNoteId,
			action,
			actorEmpNo: getEmpno(),
			remark: remark || undefined,
		});
		const refreshed = await getDebitNoteById(debitNoteId);
		hydrateExistingDebitNote(refreshed?.data ?? refreshed);
		showMessage(`PUR-DBN action '${action}' completed successfully.`, "success");
	} catch (err) {
		showErrorMessage(err?.message || `Failed to process '${action}'.`);
	} finally {
		showLoader(false);
	}
}

function bindEvents() {
	$("#btn-purdbn-load-claim").on("click", () => {
		const sclNo = ($("#purdbn-scl-search").val() || "").trim();
		if (!sclNo) {
			showErrorMessage("Please enter a QC Claim Slip No. (SCL No.).");
			return;
		}
		loadPrefillFromClaim({ sclNo });
	});

	$("#purdbn-scl-search").on("keydown", (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			$("#btn-purdbn-load-claim").trigger("click");
		}
	});

	$(document).on("input change", ".purdbn-qty-input, #purdbn-vat-rate", () => {
		recalculateTotals();
	});

	$("#purdbn-attachments").on("change", function () {
		const files = Array.from(this.files || []);
		state.selectedFiles = files;
		if (!files.length) {
			$("#purdbn-attachment-list").html('<li class="opacity-60">No files selected.</li>');
			return;
		}
		$("#purdbn-attachment-list").html(
			files
				.map(
					(f) =>
						`<li class="flex items-center justify-between p-1.5 bg-base-200/50 border border-base-200">
							<span class="font-mono text-sm truncate">${escapeHtml(f.name)}</span>
							<span class="text-xs opacity-70">${Math.ceil(f.size / 1024)} KB</span>
						</li>`,
				)
				.join(""),
		);
	});

	$("#btn-purdbn-draft").on("click", () => handleSave("DRAFT"));
	$("#btn-purdbn-submit").on("click", () => handleSave("PENDING_APPROVAL"));
	$("#btn-purdbn-return").on("click", () => handleDecision("RETURNED"));
	$("#btn-purdbn-reject").on("click", () => handleDecision("REJECTED"));
	$("#btn-purdbn-approve").on("click", () => handleDecision("APPROVED"));
}

async function init() {
	await setSelect2({ element: "#purdbn-vat-rate" });
	bindEvents();

	const initId = Number($("#purdbn-init-id").val()) || 0;
	const { wfFormKey } = getFormKey();

	if (initId) {
		try {
			const res = await getDebitNoteById(initId);
			const dbn = res?.data ?? res;
			if (dbn) {
				hydrateExistingDebitNote(dbn);
				return;
			}
		} catch (err) {
			showErrorMessage(err?.message || "Unable to load PUR-DBN document.");
		}
	}

	if (wfFormKey) {
		try {
			const res = await getDebitNoteByFormKey(wfFormKey);
			const dbn = res?.data ?? res;
			if (dbn) {
				hydrateExistingDebitNote(dbn);
				return;
			}
		} catch {
			// New form key — continue to prefill
		}
	}

	renderStatusHeader(null);
	renderAccVerification(null);
	renderFlowSummary(null);
	updateActionPanels(null);

	const initClaimSlipId = Number($("#purdbn-init-claim-slip-id").val()) || 0;
	const initSclNo = ($("#purdbn-init-scl-no").val() || "").trim();
	const initMainCsId = Number($("#purdbn-init-main-csid").val()) || 0;

	if (initClaimSlipId || initSclNo || initMainCsId) {
		await loadPrefillFromClaim({
			claimSlipId: initClaimSlipId || undefined,
			sclNo: initSclNo || undefined,
			mainCsId: initMainCsId || undefined,
		});
	}
}

$(init);

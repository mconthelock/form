import $ from "jquery";
import { fetchUtils } from "@amec/webasset/api/fetch-utils";
import { showLoader } from "@amec/webasset/preloader";
import {
	showMessage,
	showErrorMessage,
	showConfirm,
} from "@amec/webasset/utils";

const API_BASE = `${process.env.APP_API}`;
let currentState = null;
let budgetLinesCache = [];
let quotationCache = null;

function escapeHtml(val) {
	return String(val ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function formatMoney(val) {
	return Number(val ?? 0).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
}

function getFormKey() {
	return {
		NFRMNO: Number($("#wf-nfrmno").val()),
		VORGNO: $("#wf-vorgno").val(),
		CYEAR: $("#wf-cyear").val(),
		CYEAR2: $("#wf-cyear2").val(),
		NRUNNO: Number($("#wf-nrunno").val()),
	};
}

function getEmpno() {
	return $("#wf-empno").val()?.trim() || "";
}

function getFiscalYearFromIso(isoDate) {
	const d = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
	const y = d.getFullYear();
	const m = d.getMonth() + 1;
	return m >= 4 ? y : y - 1;
}

function renderStatusBadge(status) {
	const map = {
		DRAFT: "badge-ghost",
		PENDING_APPROVAL: "badge-info",
		RETURNED: "badge-warning",
		APPROVED: "badge-success",
		REJECTED: "badge-error",
		CANCELLED: "badge-neutral",
	};
	return `<span class="badge ${map[status] || "badge-outline"} font-mono font-bold">${escapeHtml(status)}</span>`;
}

function renderGroupBadge(group) {
	if (!group) return "";
	const labels = {
		REQ_START: "Requester (Return)",
		REQ_GRP: "1. Requestor",
		BUDGET_GRP: "2. Budget",
		PUR_GRP: "3. Purchaser",
	};
	return `<span class="badge badge-outline font-mono">${escapeHtml(labels[group] || group)}</span>`;
}

async function loadBudgetLines(prDate, costCenterId) {
	const fy = getFiscalYearFromIso(prDate);
	const qs = new URLSearchParams({ fiscalYear: String(fy) });
	if (costCenterId) qs.set("costCenterId", costCenterId);
	try {
		const res = await fetchUtils({
			url: `${API_BASE}/budget/plans?${qs.toString()}`,
			method: "GET",
		});
		const plans = Array.isArray(res) ? res : res?.data ?? [];
		const list = [];
		for (const plan of plans) {
			for (const line of plan.lines ?? []) {
				const catCode = line.category?.CODE || `CAT-${line.CATEGORY_ID}`;
				const catName = line.category?.NAME_TH || "";
				list.push({
					ID: line.ID,
					label: `[FY${plan.FISCAL_YEAR} • ${plan.COST_CENTER_ID}] ${catCode} ${catName} (#${line.ID})`,
				});
			}
		}
		budgetLinesCache = list;
	} catch {
		budgetLinesCache = [];
	}
}

function buildBudgetOptions(selectedId) {
	const opts = budgetLinesCache
		.map(
			(b) =>
				`<option value="${b.ID}" ${String(b.ID) === String(selectedId) ? "selected" : ""}>${escapeHtml(b.label)}</option>`,
		)
		.join("");
	return `<option value="">-- Select Budget Line --</option>${opts}`;
}

function recalcEditTotal() {
	const fx = Number($("#ed-exchange-rate").val() || 1);
	let total = 0;
	$("#ed-items-tbody tr[data-qt-item-id]").each(function () {
		const $tr = $(this);
		const checked = $tr.find(".ed-item-check").is(":checked");
		const unitPrice = Number($tr.data("unit-price") || 0);
		const qty = Number($tr.find(".ed-item-qty").val() || 0);
		const lineThb = checked ? qty * unitPrice * fx : 0;
		$tr.find(".ed-item-total").text(formatMoney(lineThb));
		total += lineThb;
	});
	$("#ed-total-thb").text(formatMoney(total));
}

async function renderEditPanel(pr) {
	$("#ed-cost-center").val(pr.COST_CENTER_ID);
	$("#ed-required-date").val(pr.REQUIRED_DATE);
	$("#ed-exchange-rate").val(pr.EXCHANGE_RATE || 1);
	$("#ed-purpose").val(pr.PURPOSE);
	$("#ed-remarks").val(pr.REMARKS || "");

	await loadBudgetLines(pr.PR_DATE, pr.COST_CENTER_ID);
	const qtRes = await fetchUtils({
		url: `${API_BASE}/pursys/quotations/${encodeURIComponent(pr.QUOTATION_ID)}`,
		method: "GET",
	});
	quotationCache = qtRes?.data ?? qtRes;

	const existingByQtItem = new Map(
		(pr.items || []).map((it) => [Number(it.QUOTATION_ITEM_ID), it]),
	);

	const rowsHtml = (quotationCache?.items || [])
		.map((qi) => {
			const ex = existingByQtItem.get(Number(qi.ID));
			const checked = Boolean(ex);
			const qty = ex ? Number(ex.QUANTITY) : Number(qi.MIN_QUANTITY || 1);
			const budgetId = ex ? ex.BUDGET_LINE_ID : "";
			const remark = ex ? ex.REMARKS || "" : "";
			return `
				<tr data-qt-item-id="${qi.ID}" data-unit-price="${Number(qi.UNIT_PRICE)}" data-moq="${Number(qi.MIN_QUANTITY || 1)}">
					<td class="text-center">
						<input type="checkbox" class="checkbox checkbox-sm checkbox-primary ed-item-check" ${checked ? "checked" : ""}>
					</td>
					<td>
						<div class="font-mono font-semibold">${escapeHtml(qi.product?.SKU || `PROD-${qi.PRODUCT_ID}`)}</div>
						<div class="text-xs opacity-70">${escapeHtml(qi.product?.NAME || "")} (${escapeHtml(qi.UNIT_CODE)})</div>
					</td>
					<td class="text-right font-mono">${formatMoney(qi.UNIT_PRICE)}</td>
					<td class="text-right font-mono opacity-70">${Number(qi.MIN_QUANTITY || 1)}</td>
					<td>
						<input type="number" min="${Number(qi.MIN_QUANTITY || 1)}" step="0.01" value="${qty}"
							class="input input-sm input-bordered w-full font-mono text-right ed-item-qty">
					</td>
					<td>
						<select class="select select-sm select-bordered w-full ed-item-budget">
							${buildBudgetOptions(budgetId)}
						</select>
					</td>
					<td class="text-right font-mono font-bold ed-item-total">0.00</td>
					<td>
						<input type="text" maxlength="255" value="${escapeHtml(remark)}"
							class="input input-sm input-bordered w-full ed-item-remark">
					</td>
				</tr>`;
		})
		.join("");

	$("#ed-items-tbody").html(rowsHtml);
	recalcEditTotal();
}

function collectEditItems() {
	const items = [];
	const errors = [];
	$("#ed-items-tbody tr[data-qt-item-id]").each(function () {
		const $tr = $(this);
		if (!$tr.find(".ed-item-check").is(":checked")) return;
		const qtItemId = Number($tr.data("qt-item-id"));
		const moq = Number($tr.data("moq") || 1);
		const qty = Number($tr.find(".ed-item-qty").val() || 0);
		const budgetLineId = Number($tr.find(".ed-item-budget").val() || 0);
		if (qty < moq) errors.push(`Item #${qtItemId}: Qty (${qty}) < MOQ (${moq})`);
		if (!budgetLineId) errors.push(`Item #${qtItemId}: Budget Line is required`);
		items.push({
			QUOTATION_ITEM_ID: qtItemId,
			QUANTITY: qty,
			BUDGET_LINE_ID: budgetLineId,
			REMARKS: $tr.find(".ed-item-remark").val()?.trim() || null,
		});
	});
	if (items.length === 0) errors.push("Please select at least one item.");
	return { items, errors };
}

async function loadPrByForm() {
	const key = getFormKey();
	const empno = getEmpno();
	showLoader({ show: true });
	try {
		const qs = new URLSearchParams({
			nfrmno: String(key.NFRMNO),
			vorgno: key.VORGNO,
			cyear: key.CYEAR,
			cyear2: key.CYEAR2,
			nrunno: String(key.NRUNNO),
			empno,
		});
		const res = await fetchUtils({
			url: `${API_BASE}/purchase-requisitions/by-form?${qs.toString()}`,
			method: "GET",
		});
		currentState = res;
		const { pr, isQuotationExpired, flowTree, permissions, splitPrWarning } = res;

		$("#pr-no-title").text(pr.PR_NO);
		$("#pr-status-badge").html(renderStatusBadge(pr.STATUS));
		$("#pr-group-badge").html(renderGroupBadge(pr.CURRENT_APPROVAL_GROUP));
		$("#pr-form-subtitle").text(
			`Form: ${pr.FORM_NO || `${key.NFRMNO}-${key.VORGNO}-${key.CYEAR}-${key.CYEAR2}-${key.NRUNNO}`} • Version ${pr.VERSION}`,
		);

		if (pr.quotation?.DOCUMENT_URL) {
			$("#pr-qt-pdf-btn").attr("href", pr.quotation.DOCUMENT_URL).removeClass("hidden");
		}

		// Warnings
		const warnings = [];
		if (isQuotationExpired) {
			warnings.push(
				`<div class="alert alert-error text-sm"><span><strong>Quotation Expired:</strong> ${escapeHtml(pr.QUOTATION_NO)} expired on ${escapeHtml(pr.QUOTATION_VALID_TO)}.</span></div>`,
			);
		}
		if (pr.IS_OVER_BUDGET_WARN) {
			warnings.push(
				`<div class="alert alert-warning text-sm"><span><strong>Over-Budget Warning:</strong> One or more budget lines exceed YTD available budget.</span></div>`,
			);
		}
		if (pr.STATUS === "RETURNED") {
			const lastReturn = (pr.logs || []).find((l) => l.EVENT_TYPE === "RETURNED");
			warnings.push(
				`<div class="alert alert-warning text-sm"><span><strong>Returned for Revision:</strong> ${escapeHtml(lastReturn?.REMARK || "Returned by approver")}</span></div>`,
			);
		}
		if (splitPrWarning?.isSuspectedSplit) {
			const rows = (splitPrWarning.relatedPrs || [])
				.map((r) => {
					const reason =
						r.matchReason === "SAME_QUOTATION"
							? "ใบเสนอราคาเดียวกัน"
							: "Cost Center & Vendor เดียวกัน";
					return `
						<tr>
							<td class="font-mono font-semibold">${escapeHtml(r.PR_NO)}</td>
							<td class="font-mono">${escapeHtml(r.PR_DATE)}</td>
							<td class="font-mono">${escapeHtml(r.STATUS)}</td>
							<td class="font-mono text-right">${formatMoney(r.TOTAL_AMOUNT_THB)}</td>
							<td>${escapeHtml(reason)}</td>
						</tr>`;
				})
				.join("");
			warnings.push(`
				<div class="border-l-4 border-error bg-error/10 p-4 text-sm space-y-2">
					<div class="font-bold text-error flex items-center gap-2">
						<span>⚠ แจ้งเตือนสงสัยการแบ่งเปิด PR (Suspected Split PR — เลี่ยงเกณฑ์ ${formatMoney(splitPrWarning.thresholdThb)} THB)</span>
					</div>
					<div>
						PR ใบนี้ยอด <strong class="font-mono">${formatMoney(splitPrWarning.currentPrAmountThb)} THB</strong>
						(ไม่มีเลขที่ Budget Requisition Form) แต่เมื่อรวมกับ PR ที่เกี่ยวข้องในรอบ ${splitPrWarning.windowDays} วัน
						ยอดรวมอยู่ที่ <strong class="font-mono text-error">${formatMoney(splitPrWarning.combinedTotalThb)} THB</strong>
						— <strong>กรุณาพิจารณาว่าจะอนุมัติต่อ (Approve) หรือส่งกลับ (Return) เพื่อให้ระบุเลขที่ Budget Requisition Form</strong>
					</div>
					<div class="overflow-x-auto bg-base-100 border border-base-300">
						<table class="table table-sm w-full text-xs">
							<thead>
								<tr class="bg-base-200">
									<th>Related PR No</th>
									<th>PR Date</th>
									<th>Status</th>
									<th class="text-right">Amount (THB)</th>
									<th>ความเชื่อมโยง</th>
								</tr>
							</thead>
							<tbody>${rows}</tbody>
						</table>
					</div>
				</div>`);
		}
		if (warnings.length > 0) {
			$("#pr-warnings-box").html(warnings.join("")).removeClass("hidden");
		} else {
			$("#pr-warnings-box").addClass("hidden");
		}

		// Read-only summary & items
		$("#ro-qt-no").text(pr.QUOTATION_NO);
		$("#ro-qt-valid").text(pr.QUOTATION_VALID_TO);
		const distinctVendors = Array.from(
			new Set(
				(pr.items || [])
					.map((it) => String(it.VENDOR_CODE || pr.VENDOR_CODE || "").trim())
					.filter(Boolean),
			),
		);
		$("#ro-vendor").text(
			distinctVendors.length > 1
				? `MULTI-VENDOR (${distinctVendors.length}): ${distinctVendors.join(", ")}`
				: `${pr.VENDOR_CODE} ${pr.VENDOR_NAME || ""}`,
		);
		$("#ro-requester").text(pr.REQUESTER_EMPNO);
		$("#ro-cc").text(pr.COST_CENTER_ID);
		$("#ro-req-date").text(pr.REQUIRED_DATE);
		$("#ro-purpose").text(pr.PURPOSE);
		$("#ro-total-thb").text(formatMoney(pr.TOTAL_AMOUNT_THB));

		$("#ro-items-tbody").html(
			(pr.items || [])
				.map((it) => {
					const bLabel = it.budgetLine?.category
						? `${it.budgetLine.category.CODE} - ${it.budgetLine.category.NAME_TH}`
						: `Line #${it.BUDGET_LINE_ID}`;
					return `
						<tr>
							<td class="text-center font-mono">${it.LINE_NO}</td>
							<td>
								<div class="font-mono font-semibold">${escapeHtml(it.SKU_SNAPSHOT)}</div>
								<div class="text-xs opacity-70">${escapeHtml(it.PRODUCT_NAME_SNAPSHOT)}</div>
							</td>
							<td class="font-mono text-xs">${escapeHtml(it.VENDOR_CODE || pr.VENDOR_CODE || "-")}</td>
							<td class="text-right font-mono">${Number(it.QUANTITY)}</td>
							<td class="font-mono">${escapeHtml(it.UNIT_CODE)}</td>
							<td class="text-right font-mono">${formatMoney(it.UNIT_PRICE)} ${escapeHtml(it.CURRENCY_CODE)}</td>
							<td class="text-right font-mono font-bold">${formatMoney(it.LINE_TOTAL_THB)}</td>
							<td class="text-xs font-mono">${escapeHtml(bLabel)}</td>
							<td class="text-xs">${escapeHtml(it.REMARKS || "-")}</td>
						</tr>`;
				})
				.join(""),
		);

		// Mode switching: Mode B (Requester Edit on Return) vs Mode A (Approver/Viewer)
		const isReturnEditable = pr.STATUS === "RETURNED" && Boolean(permissions?.canEdit);
		if (isReturnEditable) {
			$("#pr-readonly-panel").addClass("hidden");
			$("#pr-edit-panel").removeClass("hidden");
			await renderEditPanel(pr);
		} else {
			$("#pr-readonly-panel").removeClass("hidden");
			$("#pr-edit-panel").addClass("hidden");
		}

		$("#pr-approver-action-panel").toggleClass("hidden", !permissions?.canApprove);

		// Flow tree
		$("#pr-flow-tree").html(
			(flowTree || [])
				.map(
					(s) => `
					<div class="border border-base-200 p-2.5 flex items-center justify-between">
						<div>
							<span class="font-mono text-xs font-bold">Step ${escapeHtml(s.CSTEPNO)}</span>
							${renderGroupBadge(s.CEXTDATA)}
							<div class="text-xs font-mono opacity-75 mt-0.5">
								Approver: ${escapeHtml(s.VAPVNO)} ${s.VREALAPV ? `(By: ${escapeHtml(s.VREALAPV)})` : ""}
							</div>
							${s.VREMARK ? `<div class="text-xs mt-0.5">Remark: ${escapeHtml(s.VREMARK)}</div>` : ""}
						</div>
						<span class="badge badge-sm font-mono">${escapeHtml(s.CSTEPST)}</span>
					</div>`,
				)
				.join("") || '<div class="opacity-60">No flow steps found.</div>',
		);

		// Diff & Activity Logs
		$("#pr-diff-logs").html(
			(pr.logs || [])
				.map(
					(l) => `
					<div class="border-l-2 border-primary pl-2.5 py-1">
						<div class="text-xs font-mono font-bold">${escapeHtml(l.EVENT_TYPE)} (Rev ${l.REVISION_NO}) • ${escapeHtml(l.SOURCE_APP)}</div>
						<div class="text-xs opacity-70">By ${escapeHtml(l.ACTOR_EMPNO)} ${l.REMARK ? `— ${escapeHtml(l.REMARK)}` : ""}</div>
						${l.DIFF_SUMMARY_JSON ? `<pre class="mt-1 p-2 bg-base-200 text-xs font-mono overflow-x-auto">${escapeHtml(l.DIFF_SUMMARY_JSON)}</pre>` : ""}
					</div>`,
				)
				.join("") || '<div class="opacity-60">No revision history yet.</div>',
		);
	} catch (err) {
		showErrorMessage(err?.message || "Failed to load PR form data");
	} finally {
		showLoader({ show: false });
	}
}

async function handleWorkflowAction(action) {
	const remark = $("#approver-remark").val()?.trim() || "";
	if ((action === "return" || action === "reject") && !remark) {
		showErrorMessage("กรุณาระบุเหตุผล (Remark) สำหรับการ Return หรือ Reject");
		return;
	}
	const hasSplitWarning =
		action === "approve" &&
		Boolean(currentState?.splitPrWarning?.isSuspectedSplit);
	const confirmMsg = hasSplitWarning
		? `PR ใบนี้มีแจ้งเตือนสงสัยการแบ่งเปิด PR (ยอดรวม ${formatMoney(currentState.splitPrWarning.combinedTotalThb)} THB >= 100,000 THB โดยไม่มีเลขที่ Budget Requisition Form) — ยืนยันที่จะ APPROVE ต่อไปหรือไม่?`
		: `ยืนยันการทำรายการ ${action.toUpperCase()}?`;
	const confirmed = await showConfirm(confirmMsg);
	if (!confirmed) return;

	showLoader({ show: true });
	try {
		await fetchUtils({
			url: `${API_BASE}/flow/doaction`,
			method: "POST",
			data: {
				...getFormKey(),
				ACTION: action,
				EMPNO: getEmpno(),
				REMARK: remark,
			},
		});
		showMessage(`Action ${action.toUpperCase()} completed`);
		await loadPrByForm();
	} catch (err) {
		showErrorMessage(err?.message || `Failed to execute ${action}`);
	} finally {
		showLoader({ show: false });
	}
}

async function saveReturnedEdits() {
	const { items, errors } = collectEditItems();
	if (errors.length > 0) {
		showErrorMessage(errors.join("\n"));
		return null;
	}
	const pr = currentState.pr;
	const updated = await fetchUtils({
		url: `${API_BASE}/purchase-requisitions/${pr.ID}`,
		method: "PATCH",
		data: {
			VERSION: pr.VERSION,
			ACTOR_EMPNO: getEmpno() || pr.REQUESTER_EMPNO,
			SOURCE_APP: "FORM",
			COST_CENTER_ID: $("#ed-cost-center").val().trim(),
			REQUIRED_DATE: $("#ed-required-date").val(),
			EXCHANGE_RATE: Number($("#ed-exchange-rate").val() || 1),
			PURPOSE: $("#ed-purpose").val().trim(),
			REMARKS: $("#ed-remarks").val()?.trim() || null,
			items,
		},
	});
	return updated;
}

$(function () {
	loadPrByForm();

	$(document).on("input change", ".ed-item-check, .ed-item-qty, #ed-exchange-rate", recalcEditTotal);
	$(document).on("change", "#ed-cost-center", async () => {
		if (!currentState?.pr) return;
		await loadBudgetLines(currentState.pr.PR_DATE, $("#ed-cost-center").val().trim());
		$("#ed-items-tbody .ed-item-budget").each(function () {
			const prev = $(this).val();
			$(this).html(buildBudgetOptions(prev));
		});
	});

	$(document).on("click", "#btn-wf-approve", () => handleWorkflowAction("approve"));
	$(document).on("click", "#btn-wf-return", () => handleWorkflowAction("return"));
	$(document).on("click", "#btn-wf-reject", () => handleWorkflowAction("reject"));

	$(document).on("click", "#btn-form-save-only", async () => {
		showLoader({ show: true });
		try {
			const updated = await saveReturnedEdits();
			if (updated) {
				showMessage("Saved PR changes");
				await loadPrByForm();
			}
		} catch (err) {
			showErrorMessage(err?.message || "Failed to save PR (if modified elsewhere, please reload)");
		} finally {
			showLoader({ show: false });
		}
	});

	$(document).on("click", "#btn-form-resubmit", async () => {
		const confirmed = await showConfirm("Save changes and resubmit PR into the 3-group approval flow?");
		if (!confirmed) return;
		showLoader({ show: true });
		try {
			const updated = await saveReturnedEdits();
			if (!updated) return;
			await fetchUtils({
				url: `${API_BASE}/purchase-requisitions/${updated.ID}/resubmit`,
				method: "POST",
				data: {
					ACTOR_EMPNO: getEmpno() || updated.REQUESTER_EMPNO,
					VERSION: updated.VERSION,
					SOURCE_APP: "FORM",
					REMARK: $("#ed-resubmit-remark").val()?.trim() || "Resubmitted from Project Form",
				},
			});
			showMessage("PR resubmitted for approval");
			await loadPrByForm();
		} catch (err) {
			showErrorMessage(err?.message || "Failed to resubmit PR");
		} finally {
			showLoader({ show: false });
		}
	});

	$(document).on("click", "#btn-form-cancel-pr", async () => {
		const confirmed = await showConfirm("Cancel this PR and release committed budget?");
		if (!confirmed) return;
		showLoader({ show: true });
		try {
			const pr = currentState.pr;
			await fetchUtils({
				url: `${API_BASE}/purchase-requisitions/${pr.ID}/cancel`,
				method: "POST",
				data: {
					ACTOR_EMPNO: getEmpno() || pr.REQUESTER_EMPNO,
					SOURCE_APP: "FORM",
					REMARK: $("#ed-resubmit-remark").val()?.trim() || "Cancelled from Project Form",
				},
			});
			showMessage("PR cancelled");
			await loadPrByForm();
		} catch (err) {
			showErrorMessage(err?.message || "Failed to cancel PR");
		} finally {
			showLoader({ show: false });
		}
	});
});

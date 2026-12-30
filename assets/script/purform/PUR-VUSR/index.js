import $ from "jquery";
import { fetchUtils } from "@amec/webasset/api/fetch-utils";
import { showLoader } from "@amec/webasset/preloader";
import {
	showMessage,
	showErrorMessage,
	showConfirm,
} from "@amec/webasset/utils";

const API_BASE = `${process.env.APP_API}`;

function escapeHtml(val) {
	return String(val ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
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

function renderActionBadge(actionType) {
	const map = {
		CREATE: { cls: "badge-info", label: "CREATE USER" },
		UPDATE: { cls: "badge-warning", label: "UPDATE USER" },
		DELETE: { cls: "badge-error", label: "DEACTIVATE / DELETE" },
	};
	const cfg = map[actionType] || { cls: "badge-outline", label: actionType || "-" };
	return `<span class="badge ${cfg.cls} font-mono font-bold">${escapeHtml(cfg.label)}</span>`;
}

function renderStatusBadge(status) {
	const map = {
		PENDING_APPROVAL: { cls: "badge-warning", label: "PENDING APPROVAL" },
		APPROVED: { cls: "badge-success", label: "APPROVED & SYNCED" },
		REJECTED: { cls: "badge-error", label: "REJECTED" },
		SYNC_FAILED: { cls: "badge-error", label: "APPROVED (SYNC FAILED)" },
	};
	const cfg = map[status] || { cls: "badge-outline", label: status || "-" };
	return `<span class="badge ${cfg.cls} font-mono font-bold">${escapeHtml(cfg.label)}</span>`;
}

function renderDiffRows(req) {
	const before = req.BEFORE_DATA || {};
	const after = req.AFTER_DATA || {};
	const fields = [
		{ key: "VND_CODE", label: "Vendor Code" },
		{ key: "VND_NAME", label: "Vendor Name" },
		{ key: "USER_LOGIN", label: "Login ID (USR_LOGIN)" },
		{ key: "USER_NAME", label: "Full Name (USR_NAME)" },
		{ key: "USER_EMAIL", label: "Email (USR_EMAIL)" },
		{ key: "USER_ROLE", label: "Position / Duty" },
		{ key: "USER_STATUS", label: "Account Status" },
	];

	const html = fields
		.map((f) => {
			const bVal = req.ACTION_TYPE === "CREATE" ? "-" : (before[f.key] ?? "-");
			const aVal = after[f.key] ?? "-";
			const changed = String(bVal) !== String(aVal);
			return `
				<tr class="${changed ? "bg-warning/10" : ""}">
					<td class="font-bold text-primary">${escapeHtml(f.label)}</td>
					<td class="font-mono ${changed ? "line-through opacity-60" : ""}">${escapeHtml(bVal)}</td>
					<td class="font-mono ${changed ? "font-bold text-primary" : ""}">
						${escapeHtml(aVal)}
						${changed ? '<span class="badge badge-xs badge-warning ml-2">CHANGED</span>' : ""}
					</td>
				</tr>
			`;
		})
		.join("");

	$("#vusr-diff-tbody").html(html);
}

function renderFlowSteps(flow = []) {
	if (!flow.length) {
		$("#vusr-flow-list").html('<div class="opacity-60">No flow steps found.</div>');
		return;
	}
	const stepStatusLabel = {
		"1": { cls: "badge-ghost", text: "Waiting" },
		"2": { cls: "badge-ghost", text: "Queued" },
		"3": { cls: "badge-warning", text: "Pending Approval" },
		"5": { cls: "badge-success", text: "Approved" },
		"6": { cls: "badge-error", text: "Rejected" },
	};

	const html = flow
		.map((step) => {
			const st = stepStatusLabel[String(step.CSTEPST)] || {
				cls: "badge-outline",
				text: `Status ${step.CSTEPST}`,
			};
			return `
				<div class="flex flex-wrap items-center justify-between gap-2 p-2.5 border border-base-200 bg-base-50">
					<div class="flex items-center gap-3">
						<span class="font-mono font-bold text-primary">Step ${escapeHtml(step.CSTEPNO)}</span>
						<span class="font-mono">${escapeHtml(step.VAPVNO || "-")}</span>
						${step.VREMARK ? `<span class="text-xs opacity-75 italic">"${escapeHtml(step.VREMARK)}"</span>` : ""}
					</div>
					<span class="badge badge-sm ${st.cls} font-mono">${escapeHtml(st.text)}</span>
				</div>
			`;
		})
		.join("");

	$("#vusr-flow-list").html(html);
}

async function loadRequest() {
	showLoader({ show: true });
	try {
		const res = await fetchUtils({
			url: `${API_BASE}/pursys/vendors/users/requests/by-form`,
			method: "POST",
			data: {
				...getFormKey(),
				EMPNO: getEmpno(),
			},
		});

		const { request, flow, permissions } = res;
		$("#vusr-form-no").text(request.FORM_NO || `#${request.ID}`);
		$("#vusr-action-badge").html(renderActionBadge(request.ACTION_TYPE));
		$("#vusr-status-badge").html(renderStatusBadge(request.STATUS));
		$("#vusr-requester").text(request.REQUESTER_EMPNO || "-");
		$("#vusr-vendor").text(
			[request.VND_CODE, request.VND_NAME].filter(Boolean).join(" — ") || "-",
		);
		$("#vusr-target-id").text(
			request.TARGET_USER_ID ? `#${request.TARGET_USER_ID}` : "New Account",
		);
		$("#vusr-remark").text(request.REMARK || "-");

		const $alert = $("#vusr-alert-box");
		if (request.STATUS === "SYNC_FAILED") {
			$alert
				.removeClass("hidden")
				.html(
					`<div class="alert alert-error text-sm"><span><strong>Approved but SCM Sync Failed:</strong> ${escapeHtml(request.SYNC_ERROR || "Unknown error")}</span></div>`,
				);
		} else if (request.STATUS === "APPROVED") {
			$alert
				.removeClass("hidden")
				.html(
					`<div class="alert alert-success text-sm"><span>อนุมัติเรียบร้อยและซิงก์ข้อมูลไปยังตาราง <strong>SCM.USERS</strong> แล้ว (User ID: #${escapeHtml(request.TARGET_USER_ID || "-")})</span></div>`,
				);
		} else {
			$alert.addClass("hidden").empty();
		}

		renderDiffRows(request);
		renderFlowSteps(flow || []);

		if (permissions?.canApprove) {
			$("#vusr-approver-panel").removeClass("hidden");
		} else {
			$("#vusr-approver-panel").addClass("hidden");
		}
	} catch (err) {
		showErrorMessage(err?.message || "Failed to load PUR-VUSR request");
	} finally {
		showLoader({ show: false });
	}
}

async function handleAction(action) {
	const remark = $("#vusr-approver-remark").val()?.trim() || "";
	if (action === "reject" && !remark) {
		showErrorMessage("กรุณาระบุเหตุผล (Remark) ก่อนกด Reject");
		return;
	}
	const confirmed = await showConfirm(
		action === "approve"
			? "ยืนยันการอนุมัติคำขอนี้? ระบบจะอัปเดตข้อมูลไปที่ตาราง SCM.USERS อัตโนมัติเมื่ออนุมัติครบขั้นตอน"
			: "ยืนยันการปฏิเสธ (Reject) คำขอนี้?",
	);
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
		await loadRequest();
	} catch (err) {
		showErrorMessage(err?.message || `Failed to execute ${action}`);
	} finally {
		showLoader({ show: false });
	}
}

$(function () {
	loadRequest();
	$(document).on("click", "#btn-vusr-approve", () => handleAction("approve"));
	$(document).on("click", "#btn-vusr-reject", () => handleAction("reject"));
});

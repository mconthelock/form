import $ from "jquery";
import { formatNumber, removeComma } from "@amec/webasset/utils";
import { setSelect2 } from "@amec/webasset/select2";

export function escapeHtml(val) {
	return String(val ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function buildOptionsHtml(list = [], selectedValue = "", placeholder = "-- Select --") {
	const opts = [`<option value="">${escapeHtml(placeholder)}</option>`];
	for (const item of list) {
		const val = item.code || item.description;
		const label = item.description || item.code;
		const sel = String(val) === String(selectedValue) ? "selected" : "";
		opts.push(`<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`);
	}
	return opts.join("");
}

export async function renderItemsTable({
	lines = [],
	existingItems = [],
	masters = {},
	readonly = false,
}) {
	const existingMap = new Map(existingItems.map((i) => [Number(i.ORDD_ID), i]));

	if (!lines.length) {
		$("#qcscl-items-tbody").html(
			'<tr><td colspan="8" class="text-center py-6 opacity-60">No line items found for this PO.</td></tr>',
		);
		updateSelectedCounter();
		return;
	}

	const rowsHtml = lines
		.filter((l) => !l.isCancelled)
		.map((line) => {
			const orddId = Number(line.orddId);
			const saved = existingMap.get(orddId);
			const checked = saved ? "checked" : "";
			const receivedQty = Number(saved?.RECEIVED_QTY ?? line.receivedQty ?? 0);
			const rejectQty = saved ? Number(saved.REJECT_QTY ?? 0) : "";
			const disabledAttr = readonly ? "disabled" : "";
			const troubleOpts = buildOptionsHtml(
				masters.troubles || [],
				saved?.TROUBLE_CODE || "",
				"-- Trouble --",
			);
			const modelOpts = buildOptionsHtml(
				masters.models || [],
				saved?.MODEL_CODE || "",
				"-- Model --",
			);

			return `
				<tr data-ordd-id="${orddId}"
					data-line-no="${escapeHtml(line.lineNo ?? "")}"
					data-item-code="${escapeHtml(line.itemCode ?? "")}"
					data-item-desc="${escapeHtml(line.description ?? "")}"
					data-unit="${escapeHtml(line.unit ?? "PCS")}"
					data-unit-price="${escapeHtml(line.unitPrice ?? 0)}"
					data-received-qty="${receivedQty}">
					<td class="text-center">
						<input type="checkbox" class="checkbox checkbox-sm checkbox-primary qcscl-line-check" ${checked} ${disabledAttr} />
					</td>
					<td class="font-mono font-semibold">${escapeHtml(line.lineNo)}</td>
					<td>
						<div class="font-mono font-bold text-primary">${escapeHtml(line.itemCode || "-")}</div>
						<div class="text-xs opacity-75">${escapeHtml(line.description || "")}</div>
					</td>
					<td class="text-right font-mono">
						${formatNumber(receivedQty, 2)}
						<span class="text-xs opacity-60">${escapeHtml(line.unit || "PCS")}</span>
					</td>
					<td>
						<input
							type="number"
							step="any"
							min="0"
							max="${receivedQty > 0 ? receivedQty : ""}"
							class="input input-bordered input-sm w-full text-right font-mono qcscl-reject-qty"
							value="${rejectQty}"
							placeholder="0"
							${disabledAttr}
						/>
						<div class="qcscl-qty-err text-xs text-error hidden mt-0.5"></div>
					</td>
					<td>
						<select class="select select-bordered select-sm w-full qcscl-trouble" ${disabledAttr}>
							${troubleOpts}
						</select>
					</td>
					<td>
						<select class="select select-bordered select-sm w-full qcscl-model" ${disabledAttr}>
							${modelOpts}
						</select>
					</td>
					<td>
						<input
							type="text"
							class="input input-bordered input-sm w-full qcscl-defect-detail"
							value="${escapeHtml(saved?.DEFECT_DETAIL || "")}"
							placeholder="Defect details..."
							${disabledAttr}
						/>
					</td>
				</tr>
			`;
		})
		.join("");

	$("#qcscl-items-tbody").html(rowsHtml);

	if (!readonly) {
		await setSelect2({ element: ".qcscl-trouble" });
		await setSelect2({ element: ".qcscl-model" });
	}
	updateSelectedCounter();
}

export function updateSelectedCounter() {
	let selected = 0;
	let totalReject = 0;
	$("#qcscl-items-tbody tr[data-ordd-id]").each((_, el) => {
		const $tr = $(el);
		if ($tr.find(".qcscl-line-check").is(":checked")) {
			selected++;
			totalReject += Number(removeComma($tr.find(".qcscl-reject-qty").val() || "0")) || 0;
		}
	});
	$("#qcscl-total-reject-badge").text(
		`Selected: ${selected} line(s) | Reject: ${formatNumber(totalReject, 2)}`,
	);
}

export function collectAndValidateItems() {
	const items = [];
	const errors = [];

	$("#qcscl-items-tbody tr[data-ordd-id]").each((_, el) => {
		const $tr = $(el);
		const $err = $tr.find(".qcscl-qty-err");
		$err.addClass("hidden").text("");

		if (!$tr.find(".qcscl-line-check").is(":checked")) return;

		const orddId = Number($tr.data("ordd-id"));
		const lineNo = Number($tr.data("line-no")) || undefined;
		const itemCode = String($tr.data("item-code") || "");
		const itemDesc = String($tr.data("item-desc") || "");
		const unit = String($tr.data("unit") || "PCS");
		const unitPrice = Number($tr.data("unit-price")) || 0;
		const receivedQty = Number($tr.data("received-qty")) || 0;
		const rejectQty =
			Number(removeComma($tr.find(".qcscl-reject-qty").val() || "0")) || 0;
		const troubleCode = $tr.find(".qcscl-trouble").val() || undefined;
		const modelCode = $tr.find(".qcscl-model").val() || undefined;
		const defectDetail = ($tr.find(".qcscl-defect-detail").val() || "").trim() || undefined;

		if (rejectQty <= 0) {
			const msg = `Line ${lineNo || orddId}: Reject Qty must be > 0`;
			$err.removeClass("hidden").text("Must be > 0");
			errors.push(msg);
			return;
		}
		if (receivedQty > 0 && rejectQty > receivedQty) {
			const msg = `Line ${lineNo || orddId}: Reject Qty (${rejectQty}) exceeds Received Qty (${receivedQty})`;
			$err.removeClass("hidden").text(`Max ${receivedQty}`);
			errors.push(msg);
			return;
		}

		items.push({
			orddId,
			poLineNo: lineNo,
			itemCode,
			itemDesc,
			receivedQty,
			rejectQty,
			unit,
			unitPrice,
			troubleCode,
			modelCode,
			defectDetail,
		});
	});

	if (!items.length && !errors.length) {
		errors.push("Please select at least one defective line item.");
	}

	return { items, errors };
}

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
		$("#qascl-items-tbody").html(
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
						<input type="checkbox" class="checkbox checkbox-sm checkbox-primary qascl-line-check" ${checked} ${disabledAttr} />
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
							class="input input-bordered input-sm w-full text-right font-mono qascl-reject-qty"
							value="${rejectQty}"
							placeholder="0"
							${disabledAttr}
						/>
						<div class="qascl-qty-err text-xs text-error hidden mt-0.5"></div>
					</td>
					<td>
						<select class="select select-bordered select-sm w-full qascl-trouble" ${disabledAttr}>
							${troubleOpts}
						</select>
					</td>
					<td>
						<select class="select select-bordered select-sm w-full qascl-model" ${disabledAttr}>
							${modelOpts}
						</select>
					</td>
					<td>
						<input
							type="text"
							class="input input-bordered input-sm w-full qascl-defect-detail"
							value="${escapeHtml(saved?.DEFECT_DETAIL || "")}"
							placeholder="Defect details..."
							${disabledAttr}
						/>
					</td>
				</tr>
			`;
		})
		.join("");

	$("#qascl-items-tbody").html(rowsHtml);

	if (!readonly) {
		await setSelect2({ element: ".qascl-trouble" });
		await setSelect2({ element: ".qascl-model" });
	}
	updateSelectedCounter();
}

export function updateSelectedCounter() {
	let selected = 0;
	let totalReject = 0;
	$("#qascl-items-tbody tr[data-ordd-id]").each((_, el) => {
		const $tr = $(el);
		if ($tr.find(".qascl-line-check").is(":checked")) {
			selected++;
			totalReject += Number(removeComma($tr.find(".qascl-reject-qty").val() || "0")) || 0;
		}
	});
	$("#qascl-total-reject-badge").text(
		`Selected: ${selected} line(s) | Reject: ${formatNumber(totalReject, 2)}`,
	);
}

export function collectAndValidateItems() {
	const items = [];
	const errors = [];

	$("#qascl-items-tbody tr[data-ordd-id]").each((_, el) => {
		const $tr = $(el);
		const $err = $tr.find(".qascl-qty-err");
		$err.addClass("hidden").text("");

		if (!$tr.find(".qascl-line-check").is(":checked")) return;

		const orddId = Number($tr.data("ordd-id"));
		const lineNo = Number($tr.data("line-no")) || undefined;
		const itemCode = String($tr.data("item-code") || "");
		const itemDesc = String($tr.data("item-desc") || "");
		const unit = String($tr.data("unit") || "PCS");
		const unitPrice = Number($tr.data("unit-price")) || 0;
		const receivedQty = Number($tr.data("received-qty")) || 0;
		const rejectQty =
			Number(removeComma($tr.find(".qascl-reject-qty").val() || "0")) || 0;
		const troubleCode = $tr.find(".qascl-trouble").val() || undefined;
		const modelCode = $tr.find(".qascl-model").val() || undefined;
		const defectDetail = ($tr.find(".qascl-defect-detail").val() || "").trim() || undefined;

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

const MANUAL_CATEGORIES = [
	{ value: "LABOR", label: "Labor (ค่าแรง)" },
	{ value: "FREIGHT", label: "Freight / Shipping (ค่าขนส่ง)" },
	{ value: "ASSEMBLY_PART", label: "Assembly Part (Item ประกอบ)" },
	{ value: "OTHER", label: "Other (อื่นๆ)" },
];

function buildManualCategoryOptions(selected = "LABOR") {
	return MANUAL_CATEGORIES.map((c) => {
		const sel = c.value === selected ? "selected" : "";
		return `<option value="${c.value}" ${sel}>${escapeHtml(c.label)}</option>`;
	}).join("");
}

function buildManualRowHtml({
	index,
	item = {},
	masters = {},
	readonly = false,
	allowBuyerPriceEdit = false,
}) {
	const disabledAttr = readonly ? "disabled" : "";
	const priceDisabledAttr = readonly && !allowBuyerPriceEdit ? "disabled" : "";
	const priceHighlightCls =
		allowBuyerPriceEdit && readonly ? "input-warning bg-warning/10" : "";
	const itemId = item.ID ? Number(item.ID) : "";
	const category = item.ITEM_CATEGORY || "LABOR";
	const itemCode = item.ITEM_CODE || "";
	const itemDesc = item.ITEM_DESC || "";
	const qty = item.REJECT_QTY !== undefined && item.REJECT_QTY !== null ? Number(item.REJECT_QTY) : 1;
	const unit = item.UNIT || (category === "LABOR" ? "HRS" : "JOB");
	const hasPrice = item.UNIT_PRICE !== undefined && item.UNIT_PRICE !== null && item.UNIT_PRICE !== "";
	const unitPriceVal = hasPrice ? Number(item.UNIT_PRICE) : "";
	const estAmountHtml = hasPrice
		? formatNumber(qty * Number(item.UNIT_PRICE), 2)
		: '<span class="badge badge-sm badge-ghost font-mono">Pending Buyer</span>';

	const troubleOpts = buildOptionsHtml(
		masters.troubles || [],
		item.TROUBLE_CODE || "",
		"-- Trouble --",
	);
	const modelOpts = buildOptionsHtml(
		masters.models || [],
		item.MODEL_CODE || "",
		"-- Model --",
	);

	return `
		<tr class="qascl-manual-row" data-item-id="${itemId}">
			<td class="text-center font-mono font-semibold qascl-manual-row-no">${index + 1}</td>
			<td>
				<select class="select select-bordered select-sm w-full qascl-m-category" ${disabledAttr}>
					${buildManualCategoryOptions(category)}
				</select>
			</td>
			<td>
				<input
					type="text"
					class="input input-bordered input-sm w-full font-mono qascl-m-code"
					value="${escapeHtml(itemCode)}"
					placeholder="Auto / Code"
					${disabledAttr}
				/>
			</td>
			<td>
				<input
					type="text"
					class="input input-bordered input-sm w-full qascl-m-desc"
					value="${escapeHtml(itemDesc)}"
					placeholder="รายละเอียดค่าแรง / ค่าขนส่ง / Item ประกอบ..."
					${disabledAttr}
				/>
				<input
					type="text"
					class="input input-bordered input-sm w-full mt-1 qascl-m-defect"
					value="${escapeHtml(item.DEFECT_DETAIL || "")}"
					placeholder="หมายเหตุเพิ่มเติม (Optional)"
					${disabledAttr}
				/>
			</td>
			<td>
				<input
					type="number"
					step="any"
					min="0.0001"
					class="input input-bordered input-sm w-full text-right font-mono qascl-m-qty"
					value="${qty}"
					${disabledAttr}
				/>
			</td>
			<td>
				<input
					type="text"
					class="input input-bordered input-sm w-full font-mono qascl-m-unit"
					value="${escapeHtml(unit)}"
					placeholder="JOB/HRS"
					${disabledAttr}
				/>
			</td>
			<td>
				<input
					type="number"
					step="any"
					min="0"
					class="input input-bordered input-sm w-full text-right font-mono qascl-m-price ${priceHighlightCls}"
					value="${unitPriceVal}"
					placeholder="Buyer กรอกได้"
					${priceDisabledAttr}
				/>
			</td>
			<td class="text-right font-mono font-semibold qascl-m-amount">
				${estAmountHtml}
			</td>
			<td class="space-y-1">
				<select class="select select-bordered select-sm w-full qascl-m-trouble" ${disabledAttr}>
					${troubleOpts}
				</select>
				<select class="select select-bordered select-sm w-full qascl-m-model" ${disabledAttr}>
					${modelOpts}
				</select>
			</td>
			<td class="text-center">
				<button
					type="button"
					class="btn btn-sm btn-ghost text-error btn-qascl-del-manual-row ${readonly ? "hidden" : ""}"
					title="Remove row"
				>&times;</button>
			</td>
		</tr>
	`;
}

export function renderManualItemsTable({
	items = [],
	masters = {},
	readonly = false,
	allowBuyerPriceEdit = false,
}) {
	const $tbody = $("#qascl-manual-items-tbody");
	const list = items.length ? items : [{}];
	const html = list
		.map((item, idx) =>
			buildManualRowHtml({
				index: idx,
				item,
				masters,
				readonly,
				allowBuyerPriceEdit,
			}),
		)
		.join("");
	$tbody.html(html);
	updateManualTotals();
}

export function appendManualItemRow(masters = {}) {
	const $tbody = $("#qascl-manual-items-tbody");
	const index = $tbody.find("tr.qascl-manual-row").length;
	$tbody.append(
		buildManualRowHtml({
			index,
			item: {},
			masters,
			readonly: false,
			allowBuyerPriceEdit: false,
		}),
	);
	updateManualTotals();
}

export function reindexManualRows() {
	$("#qascl-manual-items-tbody tr.qascl-manual-row").each((idx, el) => {
		$(el).find(".qascl-manual-row-no").text(idx + 1);
	});
}

export function updateManualTotals() {
	const currency = $("#qascl-manual-currency").val() || "THB";
	let count = 0;
	let totalAmount = 0;
	let pendingPriceCount = 0;

	$("#qascl-manual-items-tbody tr.qascl-manual-row").each((_, el) => {
		count++;
		const $tr = $(el);
		const qty = Number(removeComma($tr.find(".qascl-m-qty").val() || "0")) || 0;
		const priceRaw = ($tr.find(".qascl-m-price").val() || "").trim();
		if (priceRaw === "") {
			pendingPriceCount++;
			$tr
				.find(".qascl-m-amount")
				.html('<span class="badge badge-sm badge-ghost font-mono">Pending Buyer</span>');
		} else {
			const price = Number(removeComma(priceRaw)) || 0;
			const amt = qty * price;
			totalAmount += amt;
			$tr.find(".qascl-m-amount").text(formatNumber(amt, 2));
		}
	});

	const pendingNote = pendingPriceCount > 0 ? ` | Pending Price: ${pendingPriceCount}` : "";
	$("#qascl-manual-total-badge").text(
		`Items: ${count} | Total: ${formatNumber(totalAmount, 2)} ${currency}${pendingNote}`,
	);
}

export function collectAndValidateManualItems() {
	const items = [];
	const errors = [];
	const currency = $("#qascl-manual-currency").val() || "THB";

	$("#qascl-manual-items-tbody tr.qascl-manual-row").each((idx, el) => {
		const $tr = $(el);
		const rowNo = idx + 1;
		const itemCategory = $tr.find(".qascl-m-category").val() || "OTHER";
		const itemCode = ($tr.find(".qascl-m-code").val() || "").trim() || undefined;
		const itemDesc = ($tr.find(".qascl-m-desc").val() || "").trim();
		const defectDetail = ($tr.find(".qascl-m-defect").val() || "").trim() || undefined;
		const rejectQty = Number(removeComma($tr.find(".qascl-m-qty").val() || "0")) || 0;
		const unit = ($tr.find(".qascl-m-unit").val() || "").trim() || "JOB";
		const priceRaw = ($tr.find(".qascl-m-price").val() || "").trim();
		const unitPrice = priceRaw === "" ? null : Number(removeComma(priceRaw));
		const troubleCode = $tr.find(".qascl-m-trouble").val() || undefined;
		const modelCode = $tr.find(".qascl-m-model").val() || undefined;

		if (!itemDesc && !itemCode) {
			errors.push(`Row #${rowNo}: กรุณาระบุรายละเอียดรายการ (Description)`);
			return;
		}
		if (rejectQty <= 0) {
			errors.push(`Row #${rowNo}: จำนวน (Qty) ต้องมากกว่า 0`);
			return;
		}
		if (unitPrice !== null && (Number.isNaN(unitPrice) || unitPrice < 0)) {
			errors.push(`Row #${rowNo}: ราคาต่อหน่วย (Unit Price) ต้องเป็นตัวเลข >= 0`);
			return;
		}

		items.push({
			poLineNo: rowNo,
			itemCategory,
			itemCode,
			itemDesc,
			receivedQty: 0,
			rejectQty,
			unit,
			unitPrice,
			currency,
			troubleCode,
			modelCode,
			defectDetail,
		});
	});

	if (!items.length && !errors.length) {
		errors.push("กรุณาเพิ่มรายการอย่างน้อย 1 รายการ");
	}

	return { items, errors };
}

export function collectBuyerItemPrices() {
	const itemPrices = [];
	const errors = [];
	const currency = $("#qascl-manual-currency").val() || "THB";

	$("#qascl-manual-items-tbody tr.qascl-manual-row").each((idx, el) => {
		const $tr = $(el);
		const itemId = Number($tr.data("item-id"));
		if (!itemId) return;
		const priceRaw = ($tr.find(".qascl-m-price").val() || "").trim();
		if (priceRaw === "") return;
		const unitPrice = Number(removeComma(priceRaw));
		if (Number.isNaN(unitPrice) || unitPrice < 0) {
			errors.push(`Row #${idx + 1}: ราคาต่อหน่วย (Unit Price) ต้องเป็นตัวเลข >= 0`);
			return;
		}
		itemPrices.push({ itemId, unitPrice, currency });
	});

	return { itemPrices, errors };
}

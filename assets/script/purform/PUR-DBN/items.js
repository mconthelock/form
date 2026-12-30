import $ from "jquery";
import { formatNumber, roundNumber } from "@amec/webasset/utils";

export function escapeHtml(str) {
	return String(str ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function fmtQty(val) {
	return formatNumber(roundNumber(Number(val || 0), 4), 2);
}

function fmtAmt(val) {
	return formatNumber(roundNumber(Number(val || 0), 2), 2);
}

export function renderDebitNoteItems({ items = [], readonly = false }) {
	const $tbody = $("#purdbn-items-tbody");
	if (!items.length) {
		$tbody.html(
			'<tr><td colspan="9" class="text-center py-6 opacity-60">No eligible Debit Note items found.</td></tr>',
		);
		$("#purdbn-items-counter").text("0 items");
		recalculateTotals();
		return;
	}

	const rows = items
		.map((item, idx) => {
			const claimSlipItemId = item.claimSlipItemId ?? item.CLAIM_SLIP_ITEM_ID ?? "";
			const orddId = Number(item.orddId ?? item.ORDD_ID);
			const poLineNo = item.poLineNo ?? item.PO_LINE_NO ?? idx + 1;
			const itemCode = item.itemCode ?? item.ITEM_CODE ?? "-";
			const itemDesc = item.itemDesc ?? item.ITEM_DESC ?? "";
			const unit = item.unit ?? item.UNIT ?? "";
			const rejectQty = Number(
				item.availableDbnQty ?? item.rejectQty ?? item.DBN_QTY ?? 0,
			);
			const originalPoQty = Number(
				item.originalPoQty ?? item.ORIGINAL_PO_QTY ?? 0,
			);
			const dbnQty = Number(item.dbnQty ?? item.DBN_QTY ?? rejectQty);
			const unitPrice = Number(item.unitPrice ?? item.UNIT_PRICE ?? 0);
			const newPoQty = Math.max(0, roundNumber(originalPoQty - dbnQty, 4));
			const lineAmount = roundNumber(dbnQty * unitPrice, 4);

			return `
				<tr
					class="purdbn-item-row"
					data-claim-slip-item-id="${escapeHtml(claimSlipItemId)}"
					data-ordd-id="${escapeHtml(orddId)}"
					data-po-line-no="${escapeHtml(poLineNo)}"
					data-item-code="${escapeHtml(itemCode)}"
					data-item-desc="${escapeHtml(itemDesc)}"
					data-unit="${escapeHtml(unit)}"
					data-reject-qty="${rejectQty}"
					data-original-po-qty="${originalPoQty}"
					data-unit-price="${unitPrice}"
				>
					<td class="text-center font-mono">${idx + 1}</td>
					<td class="text-center font-mono">${escapeHtml(poLineNo)}</td>
					<td>
						<div class="font-mono font-bold">${escapeHtml(itemCode)}</div>
						<div class="text-xs opacity-75">${escapeHtml(itemDesc)}</div>
					</td>
					<td class="text-right font-mono text-error font-semibold">${fmtQty(rejectQty)}</td>
					<td class="text-right font-mono">${fmtQty(originalPoQty)}</td>
					<td class="text-right">
						<input
							type="number"
							step="0.0001"
							min="0"
							max="${rejectQty}"
							class="input input-sm input-bordered w-28 text-right font-mono purdbn-qty-input"
							value="${dbnQty}"
							${readonly ? "disabled" : ""}
						/>
					</td>
					<td class="text-right font-mono font-bold text-primary purdbn-new-qty-cell">${fmtQty(newPoQty)}</td>
					<td class="text-right font-mono">${fmtAmt(unitPrice)}</td>
					<td class="text-right font-mono font-semibold purdbn-line-amount-cell">${fmtAmt(lineAmount)}</td>
				</tr>
			`;
		})
		.join("");

	$tbody.html(rows);
	$("#purdbn-items-counter").text(`${items.length} item${items.length === 1 ? "" : "s"}`);
	recalculateTotals();
}

export function recalculateTotals() {
	let subtotal = 0;
	$(".purdbn-item-row").each(function () {
		const $row = $(this);
		const originalPoQty = Number($row.data("original-po-qty") || 0);
		const unitPrice = Number($row.data("unit-price") || 0);
		const dbnQty = Number($row.find(".purdbn-qty-input").val() || 0);
		const newPoQty = Math.max(0, roundNumber(originalPoQty - dbnQty, 4));
		const lineAmount = roundNumber(dbnQty * unitPrice, 4);

		$row.find(".purdbn-new-qty-cell").text(fmtQty(newPoQty));
		$row.find(".purdbn-line-amount-cell").text(fmtAmt(lineAmount));
		subtotal += lineAmount;
	});

	const vatRate = Number($("#purdbn-vat-rate").val() || 0);
	const currency = ($("#purdbn-currency").val() || "THB").trim();
	const vatAmount = roundNumber((subtotal * vatRate) / 100, 4);
	const totalAmount = roundNumber(subtotal + vatAmount, 4);

	$("#purdbn-vat-rate-label").text(vatRate);
	$("#purdbn-subtotal-display").text(`${fmtAmt(subtotal)} ${currency}`);
	$("#purdbn-vat-amount-display").text(`${fmtAmt(vatAmount)} ${currency}`);
	$("#purdbn-total-amount-display").text(`${fmtAmt(totalAmount)} ${currency}`);

	return { subtotal, vatRate, vatAmount, totalAmount };
}

export function collectAndValidateItems() {
	const items = [];
	const errors = [];

	$(".purdbn-item-row").each(function (idx) {
		const $row = $(this);
		const $input = $row.find(".purdbn-qty-input");
		$input.removeClass("input-error");

		const itemCode = String($row.data("item-code") || "");
		const rejectQty = Number($row.data("reject-qty") || 0);
		const originalPoQty = Number($row.data("original-po-qty") || 0);
		const dbnQty = Number($input.val() || 0);

		if (dbnQty <= 0) {
			$input.addClass("input-error");
			errors.push(`Row #${idx + 1} (${itemCode}): DBN Qty must be greater than 0.`);
			return;
		}
		if (rejectQty > 0 && dbnQty > rejectQty) {
			$input.addClass("input-error");
			errors.push(
				`Row #${idx + 1} (${itemCode}): DBN Qty (${dbnQty}) cannot exceed QC Reject Qty (${rejectQty}).`,
			);
			return;
		}
		if (dbnQty > originalPoQty) {
			$input.addClass("input-error");
			errors.push(
				`Row #${idx + 1} (${itemCode}): DBN Qty (${dbnQty}) cannot exceed Original PO Qty (${originalPoQty}).`,
			);
			return;
		}

		const claimSlipItemIdRaw = $row.data("claim-slip-item-id");
		items.push({
			claimSlipItemId: claimSlipItemIdRaw ? Number(claimSlipItemIdRaw) : undefined,
			orddId: Number($row.data("ordd-id")),
			poLineNo: Number($row.data("po-line-no") || idx + 1),
			itemCode,
			itemDesc: String($row.data("item-desc") || "") || undefined,
			originalPoQty,
			dbnQty,
			unit: String($row.data("unit") || "") || undefined,
			unitPrice: Number($row.data("unit-price") || 0),
		});
	});

	if (!items.length && !errors.length) {
		errors.push("Please load a QC Claim Slip with at least one Debit Note item.");
	}

	return { items, errors };
}

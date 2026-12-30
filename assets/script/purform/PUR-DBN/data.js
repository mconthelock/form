import { fetchUtils } from "@amec/webasset/api/fetch-utils";

const API_BASE = `${process.env.APP_API}`;

export async function getPrefillByClaimId(claimSlipId, vatRate = 7) {
	return fetchUtils(
		`${API_BASE}/pursys/debit-notes/prefill/claim/${encodeURIComponent(claimSlipId)}?vatRate=${encodeURIComponent(vatRate)}`,
		{ method: "GET" },
	);
}

export async function getPrefillBySclNo(sclNo, vatRate = 7) {
	return fetchUtils(
		`${API_BASE}/pursys/debit-notes/prefill/scl/${encodeURIComponent(sclNo)}?vatRate=${encodeURIComponent(vatRate)}`,
		{ method: "GET" },
	);
}

export async function searchClaims(filter = {}) {
	return fetchUtils(`${API_BASE}/pursys/claims/search`, {
		method: "POST",
		body: filter,
	});
}

export async function getDebitNoteById(id) {
	return fetchUtils(`${API_BASE}/pursys/debit-notes/${encodeURIComponent(id)}`, {
		method: "GET",
	});
}

export async function getDebitNoteByFormKey(wfFormKey) {
	return fetchUtils(
		`${API_BASE}/pursys/debit-notes/by-form/${encodeURIComponent(wfFormKey)}`,
		{ method: "GET" },
	);
}

export async function saveDebitNote(payload) {
	return fetchUtils(`${API_BASE}/pursys/debit-notes`, {
		method: "POST",
		body: payload,
	});
}

export async function triggerDebitNoteFlowHook(payload) {
	return fetchUtils(`${API_BASE}/pursys/debit-notes/flow-hook`, {
		method: "POST",
		body: payload,
	});
}

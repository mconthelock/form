import { fetchUtils } from "@amec/webasset/api/fetch-utils";

const API_BASE = `${process.env.APP_API}`;

export async function getClaimMasters() {
	return fetchUtils(`${API_BASE}/pursys/claims/masters`, { method: "GET" });
}

export async function getOrderDetail(idOrPoNo) {
	return fetchUtils(`${API_BASE}/pursys/orders/${encodeURIComponent(idOrPoNo)}`, {
		method: "GET",
	});
}

export async function getOrderReceivings(idOrPoNo) {
	return fetchUtils(
		`${API_BASE}/pursys/orders/${encodeURIComponent(idOrPoNo)}/receivings`,
		{ method: "GET" },
	);
}

export async function getClaimById(id) {
	return fetchUtils(`${API_BASE}/pursys/claims/${encodeURIComponent(id)}`, {
		method: "GET",
	});
}

export async function getClaimByFormKey(wfFormKey) {
	return fetchUtils(
		`${API_BASE}/pursys/claims/by-form/${encodeURIComponent(wfFormKey)}`,
		{ method: "GET" },
	);
}

export async function saveClaimSlip(payload) {
	return fetchUtils(`${API_BASE}/pursys/claims`, {
		method: "POST",
		body: payload,
	});
}

export async function updateClaimPricing(claimId, payload) {
	return fetchUtils(
		`${API_BASE}/pursys/claims/${encodeURIComponent(claimId)}/pricing`,
		{
			method: "POST",
			body: payload,
		},
	);
}

export async function searchVendors(keyword = "") {
	return fetchUtils(`${API_BASE}/pursys/vendors/search`, {
		method: "POST",
		body: { keyword, page: 1, limit: 50 },
	});
}

export async function triggerClaimFlowHook(payload) {
	return fetchUtils(`${API_BASE}/pursys/claims/flow-hook`, {
		method: "POST",
		body: payload,
	});
}

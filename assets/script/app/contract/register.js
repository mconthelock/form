import $ from 'jquery';
import { setSelect2 } from '@amec/webasset/select2';
import { setDatePicker } from '@amec/webasset/flatpickr';
import { showLoader } from '@amec/webasset/preloader';
import { fetchMasterData, fetchDraftById, saveDraft, submitContract } from './data.js';
import { DEFAULT_CONTRACT_TYPES, DEFAULT_COMPANY_ROLES, calculateContractTermText, bindPageTransitionLoader } from './shared.js';

let endDatePicker = null;

function toggleDelegationFields() {
    const isDelegation = $('#reg-auth-sign').val() === 'DELEGATION';
    $('.delegate-field').toggleClass('hidden', !isDelegation);
}

function updateContractTerm() {
    const noEnd = $('#reg-no-end-date').is(':checked');
    const $endDate = $('#reg-end-date');
    const $term = $('#reg-contract-term');
    const fp = Array.isArray(endDatePicker) ? endDatePicker[0] : endDatePicker;
    const altInput = fp?.altInput || null;

    if (noEnd) {
        if (fp) fp.clear();
        $endDate.val('').prop('disabled', true);
        if (altInput) {
            $(altInput).prop('disabled', true).addClass('bg-slate-100 cursor-not-allowed');
        }
        $term.val('ไม่มีวันสิ้นสุด (Indefinite)');
        return;
    }

    $endDate.prop('disabled', false);
    if (altInput) {
        $(altInput).prop('disabled', false).removeClass('bg-slate-100 cursor-not-allowed');
    }

    $term.val(calculateContractTermText($('#reg-start-date').val(), $endDate.val()));
}

async function initFormPlugins() {
    const master = await fetchMasterData();
    const typeOptions = Array.isArray(master.types) && master.types.length
        ? master.types.map((t) => ({ id: String(t.TYPE_ID ?? t.id), text: t.TYPE_NAME_TH ?? t.text }))
        : DEFAULT_CONTRACT_TYPES.map((text, idx) => ({ id: String(idx + 1), text }));

    const partyOptions = Array.isArray(master.parties) && master.parties.length
        ? master.parties.map((p) => ({ id: String(p.PARTY_ID ?? p.id), text: p.PARTY_NAME ?? p.text }))
        : [];

    const roleOptions = Array.isArray(master.roles) && master.roles.length
        ? master.roles.map((r) => ({ id: String(r.ROLE_ID ?? r.id), text: r.ROLE_NAME_TH ?? r.text }))
        : DEFAULT_COMPANY_ROLES.map((text, idx) => ({ id: String(idx + 1), text }));

    await setSelect2({
        element: '#reg-contract-type',
        placeholder: '-- เลือกประเภทสัญญา --',
        allowClear: true,
        width: '100%',
        data: typeOptions,
    });

    await setSelect2({
        element: '#reg-party',
        placeholder: '-- เลือกคู่สัญญา --',
        allowClear: true,
        width: '100%',
        data: partyOptions,
    });

    await setSelect2({
        element: '#reg-company-role',
        placeholder: '-- เลือกสถานะบริษัท --',
        allowClear: true,
        width: '100%',
        data: roleOptions,
    });

    await setSelect2({
        element: '#reg-signed-status',
        minimumResultsForSearch: Infinity,
        allowClear: false,
        width: '100%',
    });

    await setSelect2({
        element: '#reg-auth-sign',
        minimumResultsForSearch: Infinity,
        allowClear: false,
        width: '100%',
    });

    await setSelect2({
        element: '#reg-renewal',
        minimumResultsForSearch: Infinity,
        allowClear: false,
        width: '100%',
    });

    await setSelect2({
        element: '#reg-elec-copy',
        minimumResultsForSearch: Infinity,
        allowClear: false,
        width: '100%',
    });

    const dateOpts = {
        dateFormat: 'Y-m-d',
        altInput: true,
        altFormat: 'd/m/Y',
        size: 'md',
    };

    setDatePicker({ element: '#reg-delegate-date', ...dateOpts });
    setDatePicker({ element: '#reg-signing-date', ...dateOpts });
    setDatePicker({
        element: '#reg-start-date',
        ...dateOpts,
        onChange: () => updateContractTerm(),
    });
    endDatePicker = setDatePicker({
        element: '#reg-end-date',
        ...dateOpts,
        onChange: () => updateContractTerm(),
    });
}

async function loadDraftIfPresent() {
    const draftId = $('#reg-draft-id').val();
    if (!draftId) return;
    try {
        const draft = await fetchDraftById(draftId);
        if (!draft) return;
        $('#reg-contract-name').val(draft.contract_name || '');
        $('#reg-contract-type').val(draft.contract_type_id || '').trigger('change');
        $('#reg-party').val(draft.party_id || '').trigger('change');
        $('#reg-company-role').val(draft.company_role_id || '').trigger('change');
        $('#reg-owner-name').val(draft.owner_name || '');
        $('#reg-owner-org').val(draft.owner_org_name || '');
        $('#reg-description').val(draft.description || '');
    } catch {
        // Ignore if draft API not ready
    }
}

$(async function () {
    bindPageTransitionLoader();
    await initFormPlugins();
    await loadDraftIfPresent();
    toggleDelegationFields();

    $('#reg-auth-sign').on('change', toggleDelegationFields);
    $('#reg-no-end-date').on('change', updateContractTerm);

    $('#btn-save-draft').on('click', async function () {
        const formEl = document.getElementById('contract-register-form');
        const fd = new FormData(formEl);
        try {
            await saveDraft(fd);
            window.alert('บันทึกฉบับร่าง (Draft) เรียบร้อยแล้ว');
            const homeUrl = $('#contract-register-app').data('home-url');
            if (homeUrl) {
                showLoader({ show: true });
                window.location.href = homeUrl;
            }
        } catch (err) {
            window.alert(`ไม่สามารถบันทึก Draft ได้ (${err.message})`);
        }
    });

    $('#contract-register-form').on('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(this);
        try {
            await submitContract(fd);
            window.alert('ส่งคำขอลงทะเบียนสัญญาไปยัง Legal Review เรียบร้อยแล้ว');
            const homeUrl = $('#contract-register-app').data('home-url');
            if (homeUrl) {
                showLoader({ show: true });
                window.location.href = homeUrl;
            }
        } catch (err) {
            window.alert(`ไม่สามารถส่งข้อมูลได้ (${err.message})`);
        }
    });
});

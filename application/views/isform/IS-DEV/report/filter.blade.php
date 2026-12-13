<section class="bg-base-100 border border-base-300 shadow-sm p-5 flex flex-col gap-4" id="report-filters">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-200 pb-3">
        <div class="flex items-center gap-2">
            <i class="fi fi-rr-filter text-primary text-base"></i>
            <h2 class="text-base font-bold text-primary uppercase tracking-wide">Filters</h2>
        </div>
        <div class="flex items-center gap-2">
            <button type="button" id="btn-apply-filter" class="btn btn-sm btn-primary gap-1.5">
                <i class="fi fi-rr-search text-sm"></i>
                <span>Search</span>
            </button>
            <button type="button" id="btn-reset-filter" class="btn btn-sm btn-outline gap-1.5">
                <i class="fi fi-rr-rotate-left text-sm"></i>
                <span>Reset</span>
            </button>
        </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-keyword">
                Search
            </label>
            <input type="text" id="filter-keyword" class="input input-sm input-bordered w-full text-sm"
                placeholder="Form No., System, Title, Requester..." autocomplete="off" />
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-planyear">
                Plan Year
            </label>
            <select id="filter-planyear" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Years</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-category">
                Form Source
            </label>
            <select id="filter-category" class="select select-sm select-bordered w-full text-sm">
                <option value="">All (IS-FORM1 &amp; IS-DEV)</option>
                <option value="1">IS-FORM1 (Annual Development Plan)</option>
                <option value="2">IS-DEV (Workflow Request)</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-jobtype">
                Job Type
            </label>
            <select id="filter-jobtype" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Types</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-status">
                IS-DEV Status
            </label>
            <select id="filter-status" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Statuses</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-spec-status">
                Spec Confirm (Form 2)
            </label>
            <select id="filter-spec-status" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Spec States</option>
                <option value="USER_UNCONFIRMED">User Unconfirmed (ยังไม่ Confirm Spec)</option>
                <option value="SPEC_OVERDUE">Spec Plan Overdue (เกินกำหนด Confirm)</option>
                <option value="DRAFT_INCOMPLETE">Draft / Checklist Incomplete (ยังไม่พร้อม Confirm)</option>
                <option value="WAIT_USER_SIGN">Waiting User Sign-Off (รอ User เซ็น)</option>
                <option value="WAIT_IS_SIGN">Waiting IS Sign-Off (รอ IS เซ็น)</option>
                <option value="CONFIRMED">Spec Confirmed (ยืนยันครบแล้ว)</option>
                <option value="NO_FORM2">No Form 2 (ยังไม่มี Form 2)</option>
            </select>
        </div>

        <div id="filter-division-wrap">
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-division">
                Division
            </label>
            <select id="filter-division" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Divisions</option>
            </select>
        </div>

        <div id="filter-department-wrap">
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-department">
                Department
            </label>
            <select id="filter-department" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Departments</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-developer">
                Developer
            </label>
            <select id="filter-developer" class="select select-sm select-bordered w-full text-sm">
                <option value="">All Developers</option>
            </select>
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-date-from">
                Request Date (From)
            </label>
            <input type="text" id="filter-date-from" class="input input-sm input-bordered w-full text-sm"
                placeholder="YYYY-MM-DD" autocomplete="off" />
        </div>

        <div>
            <label class="block text-sm font-semibold text-base-content/80 mb-1" for="filter-date-to">
                Request Date (To)
            </label>
            <input type="text" id="filter-date-to" class="input input-sm input-bordered w-full text-sm"
                placeholder="YYYY-MM-DD" autocomplete="off" />
        </div>

        <div class="sm:col-span-2 flex flex-col justify-end">
            <span class="block text-sm font-semibold text-base-content/80 mb-1.5">
                Form Workflow Status (เปิด/ปิดการแสดงผล)
            </span>
            <div class="flex flex-wrap items-center gap-3 bg-base-200/50 border border-base-300 px-3 py-1.5 rounded">
                <label class="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary cst-toggle" value="0" checked />
                    <span>Draft</span>
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary cst-toggle" value="1" checked />
                    <span>Running</span>
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary cst-toggle" value="2" checked />
                    <span>Approved</span>
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary cst-toggle" value="3" checked />
                    <span>Rejected</span>
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer text-sm">
                    <input type="checkbox" class="checkbox checkbox-sm checkbox-primary cst-toggle" value="4" checked />
                    <span>Cancelled</span>
                </label>
            </div>
        </div>
    </div>
</section>

import { initDevCreateForm } from '../IS-DEV/form-create.js';
import { checkPendingApprovalsBeforeCreate } from './pending-approvals.js';

initDevCreateForm({
    defaultFormMst: {
        VANAME: 'IS-FORM1',
        VNAME: 'Development Outline Sheet',
        VDESC: 'แบบฟอร์มขอพัฒนา / ปรับปรุงโปรแกรมคอมพิวเตอร์ประจำปี',
    },
    fixedCategory: 1,
    maxRequestType: 2,
    beforeCreateInit: ({ empno }) =>
        checkPendingApprovalsBeforeCreate({ empno }),
});

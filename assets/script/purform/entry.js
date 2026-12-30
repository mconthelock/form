const path = require('path');
module.exports = {
    // Cover Payment For Invoice Receive (AMEC-6090)
    purCpm: './assets/script/purform/PUR-CPM/index.js',

    // Scrap
    purScp_create: './assets/script/purform/PUR-SCB/create.js',
    purScp_view: './assets/script/purform/PUR-SCB/view.js',

    // PUR-NVF
    purNvf: './assets/script/purform/PUR-NVF/create.js',

    // PUR-EVA
    purEva: './assets/script/purform/PUR-EVA/create.js',
    purEvaView: './assets/script/purform/PUR-EVA/view.js',
    purEvarpt: './assets/script/purform/PUR-EVA/report.js',

    // PUR-VMM
    purVmm: './assets/script/purform/PUR-VMM/create.js',
    purVmmView: './assets/script/purform/PUR-VMM/view.js',
    purVmmrpt: './assets/script/purform/PUR-VMM/report.js',

    // PUR-CPC
    purCpc: './assets/script/purform/PUR-CPC/index.js',
    purCpcView: './assets/script/purform/PUR-CPC/view.js',
    purCpcLists: './assets/script/purform/PUR-CPC/lists.js',

    // PUR-PRA
    purPra: './assets/script/purform/PUR-PRA/index.js',

    // PUR-CUS
    purCustoms: './assets/script/purform/PUR-CUS/index.js',

    // PUR-PR
    purPr: './assets/script/purform/PUR-PR/index.js',

    // PUR-VUSR (Vendor User Master Change Approval)
    purVusr: './assets/script/purform/PUR-VUSR/index.js',

    // PUR-DBN (Purchase Debit Note)
    purDbn: './assets/script/purform/PUR-DBN/index.js',
};

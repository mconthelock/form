<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class form extends MY_Controller {
    public function __construct() {
        parent::__construct();
    }

    /**
     * GET /form/purform/PUR-DBN/form/main?no=29&orgNo=090601&y=26&y2=2026&runNo=...&empno=...&claimSlipId=...&sclNo=...&mainCsId=...&debitNoteId=...
     */
    public function main() {
        $empno = $this->input->get('empno') ?: ($_SESSION['user']->SEMPNO ?? '');
        $formKey = [
            'NFRMNO' => (int)($this->input->get('no') ?: 29),
            'VORGNO' => (string)($this->input->get('orgNo') ?: '090601'),
            'CYEAR'  => (string)($this->input->get('y') ?: '26'),
            'CYEAR2' => (string)($this->input->get('y2') ?: date('Y')),
            'NRUNNO' => (int)$this->input->get('runNo'),
        ];

        $this->views('purform/PUR-DBN/main', [
            'formKey'     => $formKey,
            'empno'       => $empno,
            'claimSlipId' => $this->input->get('claimSlipId') ?: '',
            'sclNo'       => $this->input->get('sclNo') ?: '',
            'mainCsId'    => $this->input->get('mainCsId') ?: '',
            'debitNoteId' => $this->input->get('debitNoteId') ?: '',
        ]);
    }
}

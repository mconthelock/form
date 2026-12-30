<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class form extends MY_Controller {
    public function __construct() {
        parent::__construct();
    }

    /**
     * GET /form/qaform/QA-SCL/form/main?no=28&orgNo=000401&y=26&y2=2026&runNo=...&empno=...&ordId=...&poNo=...&claimId=...
     */
    public function main() {
        $empno = $this->input->get('empno') ?: ($_SESSION['user']->SEMPNO ?? '');
        $formKey = [
            'NFRMNO' => (int)($this->input->get('no') ?: 28),
            'VORGNO' => (string)($this->input->get('orgNo') ?: '000401'),
            'CYEAR'  => (string)($this->input->get('y') ?: '26'),
            'CYEAR2' => (string)($this->input->get('y2') ?: date('Y')),
            'NRUNNO' => (int)$this->input->get('runNo'),
        ];

        $mode = strtoupper((string)($this->input->get('mode') ?: ''));
        if (!in_array($mode, ['PO', 'MANUAL'], true)) {
            $mode = '';
        }

        $this->views('qaform/QA-SCL/main', [
            'formKey' => $formKey,
            'empno'   => $empno,
            'ordId'   => $this->input->get('ordId') ?: '',
            'poNo'    => $this->input->get('poNo') ?: '',
            'claimId' => $this->input->get('claimId') ?: '',
            'mode'    => $mode,
        ]);
    }
}

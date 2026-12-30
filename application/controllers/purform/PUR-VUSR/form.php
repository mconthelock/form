<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class form extends MY_Controller {
    public function __construct() {
        parent::__construct();
    }

    /**
     * GET /form/purform/PUR-VUSR/form/main?no=...&orgNo=...&y=...&y2=...&runNo=...&empno=...
     */
    public function main() {
        $empno = $this->input->get('empno') ?: ($_SESSION['user']->SEMPNO ?? '');
        $formKey = [
            'NFRMNO' => (int)$this->input->get('no'),
            'VORGNO' => (string)$this->input->get('orgNo'),
            'CYEAR'  => (string)$this->input->get('y'),
            'CYEAR2' => (string)$this->input->get('y2'),
            'NRUNNO' => (int)$this->input->get('runNo'),
        ];

        $this->views('purform/PUR-VUSR/main', [
            'formKey' => $formKey,
            'empno'   => $empno,
        ]);
    }
}

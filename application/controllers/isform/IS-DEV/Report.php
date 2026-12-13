<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Report extends MY_Controller {
    public function __construct() {
        parent::__construct();
    }

    public function index() {
        $this->main();
    }

    public function main() {
        $empNo = isset($_SESSION['user']->SEMPNO)
            ? trim((string)$_SESSION['user']->SEMPNO)
            : (isset($_GET['empno']) ? trim((string)$_GET['empno']) : '');
        $data = [
            'title' => 'nav-report',
            'EMPNO' => $empNo,
        ];
        $this->views('isform/IS-DEV/report', $data);
    }
}

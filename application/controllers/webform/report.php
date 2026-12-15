<?php
class Report extends MY_Controller {
    public function __construct(){
        parent::__construct();
        //if(!isset($_SESSION['user'])) redirect('welcome');
        $this->load->library('FormDept');
    }

    public function index(){
        $data['department'] = $this->formdept->setFormDept();
        $data['title'] = 'nav-report';
        $this->views('webform/report/index', $data);
    }

    public function detail(){
        $target = isset($_GET['data']) ? trim($_GET['data']) : '';
        // if (!$this->isAllowedFormTarget($target)) {
        //     redirect('webform/form/create');
        //     return;
        // }

        $title = isset($_GET['title']) ? $_GET['title'] : 'nav-form-create';
        $code  = isset($_GET['code']) ? mb_substr(trim($_GET['code']), 0, 50) : '';
        $name  = isset($_GET['name']) ? mb_substr(trim($_GET['name']), 0, 200) : '';

        $this->views('webform/report/detail', array(
            'target' => $target,
            'title'  => $title,
            'code'   => $code,
            'name'   => $name,
        ));
    }
}
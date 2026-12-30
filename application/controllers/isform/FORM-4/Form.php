<?php
defined('BASEPATH') OR exit('No direct script access allowed');
require_once APPPATH.'controllers/api/webform/formmst.php';

class Form extends MY_Controller {
    use formmst;
    protected $formname;
    protected $viewDir;

    public function __construct() {
        parent::__construct();
        $this->formname = 'IS-FORM4';
        $this->viewDir = 'isform/FORM-4';
        $this->debug = true;
    }

    public function main() {
        $data = $this->setFormProp($this->formname);
        if (empty($data)) throw new Exception('Error Processing Request', 1);

        $data['mode'] = 2;
        $data['DEBUGGER'] = $this->debug ?? false;
        $this->views("{$this->viewDir}/show", $data);
    }

    public function show() {
        $this->main();
    }
}

<?php
use GuzzleHttp\Client;
defined('BASEPATH') OR exit('No direct script access allowed');
require_once APPPATH.'controllers/api/webform/formmst.php';
require_once APPPATH.'controllers/isform/IS-DEV/IsDevFormTrait.php';

class Form extends MY_Controller{
    use formmst;
    use IsDevFormTrait;
    protected $formkey;
    protected $client;
    protected $formname;
    protected $category;
    protected $viewDir;
    protected $createScript;
    protected $viewScript;

    public function __construct(){
        parent::__construct();
        $this->client = new Client(['verify' => false]);
        $this->formname = 'IS-FORM1';
        $this->category = 1;
        $this->viewDir = 'isform/IS-DEV';
        $this->createScript = 'annualForm';
        $this->viewScript = 'annualFormView';
        $this->debug = true;
    }
}
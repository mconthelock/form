<?php
use GuzzleHttp\Client;
defined('BASEPATH') OR exit('No direct script access allowed');
require_once APPPATH.'controllers/api/webform/formmst.php';

class Form extends MY_Controller{
    use formmst;

     public function __construct(){
        parent::__construct();
        $this->client = new Client(['verify' => false]);
        $this->formname = 'PUR-CUS';
        $this->viewDir = 'purform/PUR-CUS';
        $this->debug = true;
    }

    public function main(){
        $data = $this->setFormProp($this->formname);
        if(empty($data)) throw new Exception("Form master not found for '{$this->formname}'", 1);
        $data['DEBUGGER'] = $this->debug ?? false;

        $viewDir = $this->viewDir ?? 'purform/PUR-CUS';
        $data['mode'] = 1;
        if(isset($data["NRUNNO"]) && $data["NRUNNO"] != 0) {
            $this->views("{$viewDir}/show", $data);
        }else{
            //Create mode
            $this->views("{$viewDir}/create", $data);
        }
    }
}
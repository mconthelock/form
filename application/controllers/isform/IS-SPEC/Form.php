<?php
use GuzzleHttp\Client;
defined('BASEPATH') OR exit('No direct script access allowed');
require_once APPPATH.'controllers/api/webform/formmst.php';

class Form extends MY_Controller {
    use formmst;
    protected $formkey;
    protected $client;
    protected $formname;
    protected $viewDir;

    public function __construct() {
        parent::__construct();
        $this->client = new Client(['verify' => false]);
        $this->formname = 'IS-SPEC';
        $this->viewDir = 'isform/IS-SPEC';
        $this->debug = true;
    }

    private function resolveFormProp() {
        try {
            $data = $this->setFormProp($this->formname);
            if (!empty($data)) {
                return $data;
            }
        } catch (Exception $e) {
            // Fallback to query params if IS-SPEC is not yet registered in formmst
        }

        $get = array_change_key_case($_GET, CASE_LOWER);
        return [
            'NFRMNO' => $get['no'] ?? '',
            'VORGNO' => $get['orgno'] ?? '',
            'CYEAR'  => $get['y'] ?? date('y'),
            'CYEAR2' => $get['y2'] ?? date('Y'),
            'NRUNNO' => $get['runno'] ?? 0,
            'EMPNO'  => $get['empno'] ?? '',
        ];
    }

    public function main() {
        $data = $this->resolveFormProp();
        if (empty($data)) throw new Exception('Error Processing Request', 1);

        $data['mode'] = 2;
        $data['DEBUGGER'] = $this->debug ?? false;
        $this->views("{$this->viewDir}/show", $data);
    }

    public function show() {
        $data = $this->resolveFormProp();
        if (empty($data)) throw new Exception('Error Processing Request', 1);

        $data['mode'] = 2;
        $data['DEBUGGER'] = $this->debug ?? false;
        $this->views("{$this->viewDir}/show", $data);
    }
}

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
        $this->formname = 'IS-FORM2';
        $this->viewDir = 'isform/FORM-2';
        $this->debug = false;
    }

    private function getForm2($condition = []) {
        try {
            $response = $this->client->post($_ENV['APP_APIPHP'].'/form/is/is-form2/search', [
                'json' => [
                    'NFRMNO' => (int)($condition['NFRMNO'] ?? 0),
                    'VORGNO' => (string)($condition['VORGNO'] ?? ''),
                    'CYEAR'  => (string)($condition['CYEAR'] ?? ''),
                    'CYEAR2' => (string)($condition['CYEAR2'] ?? ''),
                    'NRUNNO' => (int)($condition['NRUNNO'] ?? 0),
                ],
            ]);
            return json_decode($response->getBody(), true);
        } catch (Exception $e) {
            return [];
        }
    }

    private function isDraftEditable($form, $empno) {
        if (empty($form) || empty($empno)) return false;
        $row = isset($form[0]) ? $form[0] : $form;
        if (!is_array($row)) return false;

        $status = isset($row['STATUS']) ? trim((string)$row['STATUS']) : null;
        $cst = isset($row['form']['CST']) ? trim((string)$row['form']['CST']) : null;
        $isDraft = ($status === '0' || $cst === '0');
        if (!$isDraft) return false;

        $emp = trim((string)$empno);
        $allowed = array_filter([
            trim((string)($row['APPROVER_EMPNO'] ?? '')),
            trim((string)($row['CREATED_BY'] ?? '')),
            trim((string)($row['form']['VINPUTER'] ?? '')),
            trim((string)($row['form']['VREQNO'] ?? '')),
            trim((string)($row['form1']['REQ_PIC'] ?? '')),
        ]);

        if (!empty($row['form1']['developers']) && is_array($row['form1']['developers'])) {
            foreach ($row['form1']['developers'] as $dev) {
                if (isset($dev['DEV_PIC']) && trim((string)$dev['DEV_PIC']) !== '') {
                    $allowed[] = trim((string)$dev['DEV_PIC']);
                }
            }
        }

        if (!empty($row['form']['flow']) && is_array($row['form']['flow'])) {
            foreach ($row['form']['flow'] as $step) {
                if (isset($step['VAPVNO']) && trim((string)$step['VAPVNO']) !== '') {
                    $allowed[] = trim((string)$step['VAPVNO']);
                }
            }
        }

        return in_array($emp, $allowed, true);
    }

    public function main() {
        $data = $this->setFormProp($this->formname);
        if (empty($data)) throw new Exception('Error Processing Request', 1);

        $data['mode'] = 1;
        $data['DEBUGGER'] = $this->debug ?? false;
        if (isset($data['NRUNNO']) && (int)$data['NRUNNO'] !== 0) {
            $form = $this->getForm2($data);
            $forceEditMode = isset($_GET['mode']) && (string)$_GET['mode'] === '2';
            if ($this->isDraftEditable($form, $data['EMPNO']) || (empty($form) && $forceEditMode)) {
                $data['mode'] = 2;
                $this->views("{$this->viewDir}/create", $data);
                return;
            }
            $this->views("{$this->viewDir}/show", $data);
            return;
        }

        $this->views("{$this->viewDir}/create", $data);
    }

    public function show() {
        $data = $this->setFormProp($this->formname);
        if (empty($data)) throw new Exception('Error Processing Request', 1);

        $data['mode'] = 2;
        $data['DEBUGGER'] = $this->debug ?? false;
        $this->views("{$this->viewDir}/show", $data);
    }
}
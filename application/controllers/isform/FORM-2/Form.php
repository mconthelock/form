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
        $this->debug = true;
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
        if ($cst === '2' || $cst === '3' || $status === '2' || $status === '3') {
            return false;
        }
        if ($cst !== '0' && $status !== '0') {
            return false;
        }

        $emp = trim((string)$empno);
        $flow = !empty($row['form']['flow']) && is_array($row['form']['flow']) ? $row['form']['flow'] : [];
        $currentSteps = array_filter($flow, function ($step) {
            return isset($step['CSTEPST']) && trim((string)$step['CSTEPST']) === '3';
        });

        // When the workflow has an active step (CSTEPST === '3'), including after Return
        // or auto-creation, only the active step approver/representative may open edit mode.
        if (!empty($currentSteps)) {
            foreach ($currentSteps as $step) {
                $apv = trim((string)($step['VAPVNO'] ?? ''));
                $rep = trim((string)($step['VREPNO'] ?? ''));
                if ($emp === $apv || $emp === $rep) {
                    return true;
                }
            }
            return false;
        }

        // Fallback when no active flow step exists yet (pure draft): allow form owner only.
        $owners = array_filter([
            trim((string)($row['form']['VINPUTER'] ?? '')),
            trim((string)($row['form']['VREQNO'] ?? '')),
        ]);

        return in_array($emp, $owners, true);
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
<?php
defined('BASEPATH') OR exit('No direct script access allowed');

trait IsDevFormTrait {
    private function getFormIsDev($condition = []){
        try{
            $response = $this->client->post($_ENV['APP_APIPHP']."/form/is/is-dev/search", [
                'json' => [
                    'NFRMNO' => $condition['NFRMNO'],
                    'VORGNO' => $condition['VORGNO'],
                    'CYEAR'  => $condition['CYEAR'],
                    'CYEAR2' => $condition['CYEAR2'],
                    'NRUNNO' => $condition['NRUNNO'],
                    'EMPNO'  => $condition['EMPNO'],
                ]
            ]);
            return json_decode($response->getBody(), true);
        }catch(Exception $e){
            return [];
        }
    }

    private function isDraftEditable($form, $empno){
        if (empty($form) || empty($empno)) return false;
        $row = isset($form[0]) ? $form[0] : $form;
        if (!is_array($row)) return false;

        $status = isset($row['STATUS']) ? trim((string)$row['STATUS']) : null;
        $cst = isset($row['form']['CST'])
            ? trim((string)$row['form']['CST'])
            : (isset($row['CST']) ? trim((string)$row['CST']) : null);

        $isDraft = ($status === '0' || strtolower((string)$status) === 'draft' || $cst === '0');
        $inputBy = $row['INPUTBY'] ?? ($row['INPUT_BY'] ?? ($row['form']['VINPUTER'] ?? ($row['VINPUTER'] ?? '')));

        return $isDraft && trim((string)$empno) === trim((string)$inputBy);
    }

    public function main(){
        $data = $this->setFormProp($this->formname);
        $data['DEBUGGER'] = $this->debug ?? false;
        $data['CATEGORY'] = $this->category ?? 2;
        $data['PLANYEAR'] = date('Y');
        $data['createScript'] = $this->createScript ?? 'devForm';
        $data['viewScript'] = $this->viewScript ?? 'devFormView';
        if(empty($data)) throw new Exception("Error Processing Request", 1);

        $viewDir = $this->viewDir ?? 'isform/IS-DEV';
        $data['mode'] = 1;
        if(isset($data["NRUNNO"]) && $data["NRUNNO"] != 0) {
            $form = $this->getFormIsDev($data);
            $forceEditMode = empty($form) && isset($_GET['mode']) && (string)$_GET['mode'] === '2';
            if ($this->isDraftEditable($form, $data['EMPNO']) || $forceEditMode) {
                $data['mode'] = 2;
                $this->views("{$viewDir}/create", $data);
                return;
            }
            $this->views("{$viewDir}/show", $data);
        }else{
            //Create mode
            $this->views("{$viewDir}/create", $data);
        }
    }

    public function show(){
        $data = $this->setFormProp($this->formname);
        if(empty($data)) throw new Exception("Error Processing Request", 1);

        $viewDir = $this->viewDir ?? 'isform/IS-DEV';
        $data['viewScript'] = $this->viewScript ?? 'devFormView';
        $data['mode'] = 2;
        $this->views("{$viewDir}/show", $data);
    }
}
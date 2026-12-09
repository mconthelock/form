<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Contract extends MY_Controller {
    public function __construct() {
        parent::__construct();
    }

    /**
     * Page 1: Home Screen
     * Route: app/contract
     */
    public function index() {
        $data['title']       = 'contract';
        $data['active_page'] = 'home';
        $this->views('app/contract/index', $data);
    }

    /**
     * Page 2: Contract Registration
     * Route: app/contract/register
     */
    public function register() {
        $data['title']       = 'contract';
        $data['active_page'] = 'register';
        $data['draft_id']    = $this->input->get('draft_id') ?? '';
        $this->views('app/contract/register', $data);
    }

    /**
     * Page 3: Contract Status & Record
     * Route: app/contract/record
     */
    public function record() {
        $data['title']       = 'contract';
        $data['active_page'] = 'record';
        $this->views('app/contract/record', $data);
    }
}

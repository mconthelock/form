<?php
    defined('BASEPATH') OR exit('No direct script access allowed');
    use duncan3dc\Laravel\BladeInstance;
    class MY_Controller extends CI_Controller {
        protected $views = APPPATH . 'views';
        protected $cache = APPPATH . 'cache';
        protected $blade;
        protected $callback;

        public function __construct(){
            parent::__construct();
             if(is_cli()){
                $server = preg_replace('/\d+/u', '', gethostname());
                $this->callback = 'https://'.$server.'/form/authen/index/6/';
            }else{
                $this->callback = 'https://' . $_SERVER['HTTP_HOST'].'/form/authen/index/6/';
            }
            $this->blade = new BladeInstance($this->views, $this->cache);
            $this->load->database();
            $this->load->library('mail');
            $GLOBALS['version'] = $_ENV['STATE'] == 'production' ? $_ENV['VERSION'] :time();
        }

        protected function requiresAuthCookie($view_name){
            $relative = str_replace('.', '/', ltrim((string)$view_name, '/'));
            $viewFile = rtrim($this->views, '/\\') . DIRECTORY_SEPARATOR . $relative . '.blade.php';
            if (!is_file($viewFile)) {
                return false;
            }
            $head = file_get_contents($viewFile, false, null, 0, 256);
            if ($head === false) {
                return false;
            }
            return (bool) preg_match('/@extends\s*\(\s*[\'"]layouts[\/.]i?template[\'"]\s*\)/', $head);
        }

        public function views($view_name, $data = array()){
            $appName = $_ENV['APP_NAME'] ?? '';
            if (
                !is_cli()
                && !$this->isAjaxRequest()
                && $appName !== ''
                && empty($_COOKIE[$appName])
                && $this->requiresAuthCookie($view_name)
            ) {
                $authUrl = rtrim($_ENV['APP_HOST'] ?? '', '/') . '/form/authen/index/' . ($_ENV['APP_ID'] ?? '1');
                header('Cache-Control: no-store, no-cache, must-revalidate');
                header('Location: ' . $authUrl, true, 302);
                exit;
            }
            echo $this->blade->render($view_name, $data);
        }

        public function session_expire(){
            if(!isset($_SESSION['user'])){
                if ($this->isAjaxRequest()) {
                    echo json_encode(['status' => '403', 'url' => $this->callback]);
                    exit;
                } else {
                    redirect($this->callback);
                    session_write_close();
                    exit;
                }
            }
        }

        public function isAjaxRequest() {
            return isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest';
        }

        public function _servername(){
            return strtolower(preg_replace('/\d+/u', '', gethostname()));
        }


        /**
         * Send email
         */
        public function sendMail(){
            $data = $this->input->post('data');
            if (empty($data)) {
                echo json_encode(['status' => 'error', 'message' => 'No data provided for sending email.']);
                return;
            }
            $this->mail->sendmail($data);
        }

         /**
         * convert date to database format
         * @param string $date
         */
        public function conVdateToDB($date){
            return date('j/n/Y',strtotime($date));
        }

        /**
         * Convert image to base64
         * @param string $pathFile
         */
        public function conVBase64($pathFile){
            $mimeType = 'image/png';
            $baseURL = '';
            if(!file_exists($pathFile)) return $baseURL;
            $baseURL = 'data:' . $mimeType . ';base64,' . base64_encode(file_get_contents($pathFile));
            return $baseURL;
        }
    }

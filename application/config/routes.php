<?php
defined('BASEPATH') OR exit('No direct script access allowed');

$route['default_controller'] = 'authen';
$route['404_override'] = '';
$route['translate_uri_dashes'] = FALSE;
$route['isform/is-spec'] = 'isform/IS-SPEC/form/main';
$route['isform/is-spec/(:any)'] = 'isform/IS-SPEC/$1';
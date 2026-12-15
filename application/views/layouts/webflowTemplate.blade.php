<!DOCTYPE html>
<html lang="en" data-theme="light">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <meta name="base_url" content="{{ base_url() }}">
    <meta name="root_url" content="{{ root_url() }}">
    <link rel="manifest" href="{{ base_url() }}manifest.json?ver={{ $GLOBALS['version'] }}">
    <meta name="appname" content="{{ $_ENV['APP_NAME'] }}">
    <meta name="appstatus" content="{{ $_ENV['STATE'] }}">
    <meta name="theme-color" content="#C0C0C0">
    <meta name="appname" content="{{ $_ENV['APP_NAME'] }}">
    <meta name="appstatus" content="{{ $_ENV['STATE'] }}">
    <link rel="shortcut icon" href="{{ base_url() }}assets/images/favicon.ico">
    <link rel="apple-touch-icon" href="{{ base_url() }}assets/images/favicon.ico">
    <link rel="apple-touch-startup-image" href="{{ base_url() }}assets/images/icon_512.png">
    <title>AMEC Webflow</title>
    <link rel="stylesheet" href="{{ $_ENV['APP_CDN'] }}/icofont/icofont.min.css">
    <link rel="stylesheet" href="{{ $_ENV['APP_CDN'] }}/flaticon/3.3.1/all/all.min.css">
    <link rel="stylesheet" href="{{ base_url() }}assets/dist/css/tailwind.css?ver={{ $GLOBALS['version'] }}">
    @yield('styles')
</head>

<body class="flex flex-col min-h-screen">
    <input type="checkbox" id="loading-box" class="modal-toggle" checked />
    <div class="flex w-full gap-3 px-4 mt-20 mb-20 md:px-8 lg:my-5">
        <div class="flex-1 min-w-0">@yield('contents')</div>
        @if (isset($DEBUGGER) && $DEBUGGER === true)
            <div class="flex-none">
                @include('layouts/form-debugger')
            </div>
        @endif
    </div>
    @yield('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/debugger.js?ver={{ $GLOBALS['version'] }}"></script>
</body>

</html>

@extends('layouts/webflowTemplate')

@section('contents')
    <main class="flex flex-col gap-4">
        @include('layouts/form-header')
        @include('layouts/form-header-info')

        @include('gpform/GP-UNF/index/request-info')

        <section class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div class="xl:col-span-8">
                @include('gpform/GP-UNF/index/catalog')
            </div>
            <div class="xl:col-span-4 xl:sticky xl:top-4">
                @include('gpform/GP-UNF/index/cart')
            </div>
        </section>

        @include('gpform/GP-UNF/index/size-modal')
        @include('layouts/form-action')
    </main>
@endsection

@section('scripts')
    <script src="{{ $_ENV['APP_JS'] }}/gpUNF.js?ver={{ $GLOBALS['version'] }}"></script>
@endsection

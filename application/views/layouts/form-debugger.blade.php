<section class="flex flex-col w-80">
    <h1 class="text-lg font-bold mb-3">Debug Information</h1>
    <div class="flex flex-col gap-2 p-3 bg-gray-200 border border-gray-300">
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">NFRMNO:</span>
            <input class="input" id="debug-fno" value="{{ $NFRMNO }}"></input>
        </div>
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">VORGNO:</span>
            <input class="input" id="debug-vorgno" value="{{ $VORGNO }}"></input>
        </div>
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">CYEAR:</span>
            <input class="input" id="debug-cyear" value="{{ $CYEAR }}"></input>
        </div>
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">CYEAR2:</span>
            <input class="input" id="debug-cyear2" value="{{ $CYEAR2 }}"></input>
        </div>
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">RUNNO:</span>
            <input type="number" class="input" id="debug-runno" value="{{ $NRUNNO }}"></input>
        </div>
        <div class="flex gap-2 items-center">
            <span class="font-bold min-w-20">EMPNO:</span>
            <input class="input" id="debug-empno" value="{{ $EMPNO }}"></input>
        </div>

        <button class="btn btn-primary mt-3" id="debug-view">View</button>
        <button class="btn btn-neutral mt-1" id="debug-create">Create</button>
        <button class="btn btn-warning mt-1" id="debug-fill">Auto Fill</button>

        <div id="debug-flow" class="mt-5"></div>
</section>

/* global AFRAME */
function padZeros(num, size){ return ('000000000' + num).substr(-size); }


/**
 * Provide a timer based on elapsed system time
 */
AFRAME.registerComponent("signal-timer", {
  schema: {
    throttle: { default: 100 }, // every 100ms check timer
    intervalArray: { default: [2, 4, 2, 6] } // an ordered array of numbers representing the time in seconds for each interval
  },
  init: function() {
    // throttle tick
    this.tick = AFRAME.utils.throttleTick(this.tick, this.data.throttle, this);
  },
  update: function() {
    // start time now
    this.start = Date.now();
    this.intervalIndex = 1; // 1-indexed
    this.oldIntervalIndex = 1;

    // this.hasIntervalArray = this.data.intervalArray.length > 0;

    this.intervalArrayLengthSeconds = this.data.intervalArray.reduce(
      (accumulator, currentValue) => accumulator + currentValue
    ); // if this line produces error it's likely invalid interval value
    this.intervalCount = this.data.intervalArray.length;

    // console.log(this.intervalArrayLengthSeconds);
  },
  tick: function() {
    this.deltaMilliseconds = Date.now() - this.start; // milliseconds elapsed since start, 0-indexed
    this.deltaSeconds = this.deltaMilliseconds / 1000; // seconds elapsed since start, 0-indexed

    const getVariableIntervalIndex = deltaSeconds => {
      // 1-indexed
      // If delta seconds is longer than the time of all of the intervals, then only process the remainder
      if (deltaSeconds > this.intervalArrayLengthSeconds) {
        // console.log("OVER TIME");
        counter = deltaSeconds % this.intervalArrayLengthSeconds;
      } else {
        var counter = deltaSeconds;
      }

      for (var i = 0; i < this.data.intervalArray.length; i++) {
        counter = counter - this.data.intervalArray[i];
        if (counter < 0) {
          break;
        }
      }
      // console.log("return i", i + 1);
      return i + 1; // 1-indexed
    };

    const getCurrentCycleCounter = deltaSeconds => {
      var _counter;
      if (deltaSeconds > this.intervalArrayLengthSeconds) {
        // console.log("OVER TIME");
        _counter = deltaSeconds % this.intervalArrayLengthSeconds;
      } else {
        _counter = deltaSeconds;
      }
      return _counter
    }
    
    const getCurrentIntervalCounter = cycleCounter => {
      var _counter = cycleCounter;
      for (var i = 0; i < this.data.intervalArray.length; i++) {
        _counter = _counter - this.data.intervalArray[i];
        if (_counter < 0) {
          _counter = _counter + this.data.intervalArray[i];
          break;
        }
      }
      return _counter;
    }
    
    
    this.intervalIndex = getVariableIntervalIndex(this.deltaSeconds); // 1-indexed

    this.cycleCounter = getCurrentCycleCounter(this.deltaSeconds);
    // console.log("this.cycleCounter", this.cycleCounter)
    
    this.intervalLength = this.data.intervalArray[this.intervalIndex - 1];
    // console.log("this.intervalLength", this.intervalLength)
    
    this.intervalCounter = getCurrentIntervalCounter(this.cycleCounter)
    // console.log("this.intervalCounter", this.intervalCounter)

    this.intervalCountdown = this.intervalLength - this.intervalCounter;
    // console.log("this.intervalCountdown", this.intervalCountdown)

    
    // increment intervalIndex in global state - the good way
    if (this.oldIntervalIndex !== this.intervalIndex) {
      this.el.sceneEl.emit("setindex", { amount: this.intervalIndex });
      this.oldIntervalIndex = this.intervalIndex;
    }

    // increment intervalIndex in global state - the bad way, don't manipulate state directly, instead use handlers
    // const state = AFRAME.scenes[0].systems.state.state;
    // state.signal.now.intervalIndex = this.intervalIndex;

    // console.log(signal_debug)
  }
});

AFRAME.registerComponent("signal-debug", {
  schema: {
    throttle: { default: 100 }, // every 100ms check timer
    displayTargetCycleCounter: { type: "selector" }, 
    displayTargetIntervalCountdown: { type: "selector" },
    displayTargetCycleLength: { type: "selector" }
  },
  init: function() {
    this.tick = AFRAME.utils.throttleTick(this.tick, this.data.throttle, this);
  },
  tick: function() {
    const state = AFRAME.scenes[0].systems.state.state;
    const timer = this.el.components["signal-timer"];

    if (this.data.displayTargetCycleCounter) {
      function timeFormat(ms) {
        return new Date(ms).toISOString().slice(11, -3);
      }
      // this.data.displayTarget.setAttribute('value', new Date(timer.deltaMilliseconds).toISOString());
      this.data.displayTargetCycleCounter.setAttribute(
        "value",
        // timer.cycleCounter
       timeFormat(timer.cycleCounter * 1000)
//        timeFormat(timer.deltaMilliseconds)
      );
    }

    if (this.data.displayTargetIntervalCountdown) {
      this.data.displayTargetIntervalCountdown.setAttribute(
        "value",
        padZeros(Math.ceil(timer.intervalCountdown.toFixed( 1 )),2)
      );
    }
    
    if (this.data.displayTargetCycleLength) { 
      function timeFormat(ms) {
        return new Date(ms).toISOString().slice(11, -3);
      }
      this.data.displayTargetCycleLength.setAttribute(
      "value",
        timeFormat(timer.intervalArrayLengthSeconds * 1000)
      ) 
    }
      const signal_debug = ''
//     const signal_debug = `
// ===== SIGNAL DEBUG =====
// ${Array(state.signal.now.intervalIndex - 1)
//   .fill(".")
//   .join("")}v
// INTERVALS:
// 12345678910--------20--------30
// PHASE1:
// ${state.signal.card.phase["2"].timing}
// PHASE2:
// ${state.signal.card.phase["4"].timing}
// ${Array(state.signal.now.intervalIndex - 1)
//   .fill(".")
//   .join("")}^

// CURRENT INTERVAL: ${state.signal.now.intervalIndex}
// CURRENT PHASE1: ${state.signal.now.phase["2"]}
// CURRENT PHASE2: ${state.signal.now.phase["4"]}

// UPTIME MS: ${timer.deltaMilliseconds}

// INTERVALS ARRAY COUNT: ${timer.intervalCount}
// COMPUTED TOTAL CYCLE LENGTH: ${timer.intervalArrayLengthSeconds}
//         `;

    AFRAME.log(signal_debug);

    // make an `input` string fit a specific `length` by padding or trimming
    var makeFit = function (input, length) {
      var output = input.substring(0, length);
      return output.padEnd(length);
    }

    // create `count` numerical column headers with `selected1Index` integer selected as indicated by >i< markers 
    var numberHeaderWithSelector = function (count, selected1Index) {
      var output = ''
      for (var i = 1; i <= count; i++) {
        if (i == selected1Index) {
          if (i < 10) { output += '>' + i + '<' } else { output += '>' + i }
        } else {
          if (i < 10) {output += ' ' + i + ' ' } else { output += ' ' + i}
        }
      }
      return output
    }
    
    // GGYRRRRRR > G  G  Y >R< R  R  R  R  R
    var stringSpacedRowWithSelector = function (inputString, selected1Index) {
      var output = ''
      for (var i = 1; i <= inputString.length; i++) {
        if (i == selected1Index) {
          output += '│' + inputString[i - 1] + '│';
        } else {
          output += ' ' + inputString[i - 1] + ' ';
        }
      }
      return output
    }
    
    var signal_terminal = `

╔═TIMING CARD════════════════╦═INTERVALS═══════════════════╗
║ ${makeFit(state.signal.card.name, 26)} ║ ${numberHeaderWithSelector(timer.data.intervalArray.length, state.signal.now.intervalIndex)} ║
╠═PHASES═════════════════════╬═════════════════════════════╣
`

    const phaseKeys = Object.keys(state.signal.card.phase);
    
    for (var i = 0; i < phaseKeys.length; i++) {
      signal_terminal += `║ ${makeFit(phaseKeys[i], 3)} ${makeFit(state.signal.card.phase[phaseKeys[i]].name, 22)} ║`
      signal_terminal += ` ${stringSpacedRowWithSelector(state.signal.card.phase[phaseKeys[i]].timing, state.signal.now.intervalIndex)} ║
`

    }

  
    document.querySelector("#intervals-display").setAttribute("value", signal_terminal)

    
  }
});

AFRAME.registerComponent('flash', {
  schema: {
    length: {
      default: 500
    }
  },
  init: function () {
    this.throttledFunction = AFRAME.utils.throttle(this.toggleVisibility, this.data.length, this);
  },
  toggleVisibility: function () {
    this.el.setAttribute('visible', !this.el.getAttribute('visible'));
  },
  tick: function (time, timeDelta) {
    this.throttledFunction();  // Called once a second.
  }
});
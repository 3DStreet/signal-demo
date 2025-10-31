/* global AFRAME */
function padZeros(num, size){ return ('000000000' + num).substr(-size); }

/**
 * Provide a timer based on elapsed system time
 */

const SIGNALCARD_FLASHING_RED = {
  phase: {
    "2": { name: "First St", timing: "R0" },
    "4": { name: "Second Av", timing: "0R" }
  },
  intervals: [1, 1],
  name: "Flashing Red"
};

// KEY: R = RED; Y = YELLOW; G = GREEN; 0 = OFF; W = WALK; F = Flashing Red Hand; H = Red Hand

const SIGNALCARD_16TH_HARRISON = {
  phase: {
    "2": { name: "Harrison (NB)", timing: "GGYRRRRRR" },
    "4": { name: "16th St (EB)", timing: "RRRRGGGYR" },
    "6": { name: "Harrison (SB)", timing: "GGYRRRRRR" },
    "8": { name: "16th St (WB)", timing: "RRRRGGGYR" },
    "2p": { name: "Peds Xing 16th (ES)", timing: "WFHHHHHHH" },
    "4p": { name: "Peds Xing Harrison (SS)", timing: "HHHHWFFHH" },
    "6p": { name: "Peds Xing 16th (WS)", timing: "WFHHHHHHH" },
    "8p": { name: "Peds Xing Harrison (NS)", timing: "HHHHWWFHH" }
  },
  intervals: [13.5, 10, 4, 1.5, 11.5, 2, 12, 4, 1.5],
  name: "16th and Harrison"
};

const INITIAL_STATE = {
  signal: {
    card: SIGNALCARD_16TH_HARRISON,
    now: {
      intervalIndex: 1, // this is a 1-indexed counter
      phase: {}
    }
  }
};

AFRAME.registerState({
  initialState: INITIAL_STATE,
  handlers: {
    setindex: function(state, action) {
      state.signal.now.intervalIndex = action.amount;
    },
    increaseindex: function(state, action) {
      state.signal.now.intervalIndex += action.amount;
    }
  },
  computeState: function(newState, payload) {
    const intervalIndex0Indexed = newState.signal.now.intervalIndex - 1;
    // for each key in signal.card.phase
    for (const [key, value] of Object.entries(newState.signal.card.phase)) {
      // do something with `key` and `value`
      newState.signal.now.phase[key] =
        newState.signal.card.phase[key].timing[intervalIndex0Indexed];
    }
    newState.signal.now.intervalIndexPadded = padZeros(newState.signal.now.intervalIndex,2);
  }
});

define(function () {
    const keycodes = {
        left: {"KeyA": true, "ArrowLeft": true},
        right: {"KeyD": true, "ArrowRight": true},
        up: {"KeyW": true, "ArrowUp": true},
        down: {"KeyD": true, "ArrowDown": true},
    };
    const keys = {};
    const axis = {
        horizontal: 0, // 0: no input;  1: right;  -1: left.
        vertical: 0, // 0: no input;  1: down;  -1: up.
    };

    const keyEvents = (function () {
        function onKey(e, flag) {
            if (keycodes.left[e.code]) {
                axis.horizontal = flag ? -1 : 0;
            }
            if (keycodes.right[e.code]) {
                axis.horizontal = flag ? 1 : 0;
            }
            if (keycodes.up[e.code]) {
                axis.vertical = flag ? -1 : 0;
            }
            if (keycodes.down[e.code]) {
                axis.vertical = flag ? 1 : 0;
            }
            if (!e.repeat) {
                keys[e.code] = flag;
            }
        }

        return {
            down: function (e) {
                onKey(e, true);
            },
            up: function (e) {
                onKey(e, false);
            }
        };
    })();

    const touchEvents = (function () {
        // Radius of wheel, used to determine the level of input horizontal/vertical
        // axis (decimal between -1 and 1).
        // const wheelRadius = Math.round(window.innerWidth * 0.16);
        const wheelRadius = 50;

        // Set the position of wheel when touch starts.
        let wheel = null;

        function pointFromTouch(e) {
            const p = e.touches[0];
            return {x: p.clientX, y: p.clientY};
        }

        function deltaToAxis(delta) {
            let k = Math.abs(delta) / wheelRadius;
            if (k > 1) {
                k = 1;
            }
            return k * Math.sign(delta);
        }

        function clearAxis() {
            axis.horizontal = 0;
            axis.vertical = 0;
        }

        return {
            // Set the position of wheel when touch starts.
            start: function (e) {
                wheel = pointFromTouch(e);
                clearAxis();
            },
            // Clear the position of wheel when touch ends.
            end: function () {
                wheel = null;
                clearAxis();
            },
            // Calculate how the user is steering the wheel.
            move: function (e) {
                if (!wheel) {
                    console.error("ontouchmove called, but there isn't a wheel!");
                    return;
                }
                const touch = pointFromTouch(e);
                const delta = {
                    x: touch.x - wheel.x,
                    y: touch.y - wheel.y,
                };
                axis.horizontal = deltaToAxis(delta.x);
                axis.vertical = deltaToAxis(delta.y);
            },
        };
    })();

    // Phone tilt: gamma is the left/right lean in degrees. Upright is ignored
    // inside the dead zone, and full speed is reached at TILT_FULL.
    const TILT_DEAD = 2;
    const TILT_FULL = 20;
    let tilt = 0;

    function onTilt(e) {
        if (e.gamma === null) {
            return;
        }
        const lean = Math.abs(e.gamma) - TILT_DEAD;
        tilt = lean > 0 ?
            Math.sign(e.gamma) * Math.min(lean / (TILT_FULL - TILT_DEAD), 1) : 0;
    }

    function listenForTilt() {
        window.addEventListener("deviceorientation", onTilt);
    }

    // iOS only hands out motion data after a tap and a permission prompt.
    const Orientation = window.DeviceOrientationEvent;
    if (Orientation && typeof Orientation.requestPermission === "function") {
        document.addEventListener("touchend", function () {
            Orientation.requestPermission().then(function (state) {
                if (state === "granted") {
                    listenForTilt();
                }
            }).catch(console.error);
        }, {once: true});
    } else {
        listenForTilt();
    }

    document.addEventListener("keydown", keyEvents.down);
    document.addEventListener("keyup", keyEvents.up);
    document.addEventListener("touchstart", touchEvents.start);
    document.addEventListener("touchmove", touchEvents.move);
    document.addEventListener("touchend", touchEvents.end);

    return {
        // Check whether there has been a Space key pressed.
        onSpace: function () {
            return this.onKey("Space");
        },

        onKey: function (code) {
            if (keys[code]) {
                keys[code] = false;
                return true;
            }
            return false;
        },

        // Axis value between -1 and 1, a negative value indicates left input,
        // a positive value indicates right input, while a zero value indicates
        // no input at all.
        horizontalAxis: function () {
            // Keys and swipes win over tilt.
            return axis.horizontal || tilt;
        },

        // Axis value between -1 and 1, a negative value indicates up input,
        // a positive value indicates down input, while a zero value indicates
        // no input at all.
        verticalAxis: function () {
            return axis.vertical;
        }
    }
});

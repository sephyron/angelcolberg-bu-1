/**
 * Main application controller
 */
(function() {
    angular
        .module('portfolio-app')
        .controller('MainController', MainController);

    MainController.$inject = ['$rootScope', '$routeParams'];

    function MainController($rootScope, $routeParams) {
        $rootScope.cssClass = 'view1';
        $rootScope.path = '/' + ($routeParams.dir || '');
        $rootScope.anno = new Date().getFullYear();

        initializeWaves();
    }

    function initializeWaves() {
        var wavesElement = document.getElementById('waves');

        if (!wavesElement || typeof SineWaves === 'undefined') {
            return;
        }

        var colors = [
            [62, 35, 255],
            [60, 255, 60],
            [255, 35, 98],
            [45, 175, 230],
            [255, 0, 255],
            [255, 128, 0]
        ];
        var lightColors = [
            [184, 210, 190],
            [179, 197, 220],
            [218, 187, 184],
            [218, 201, 164],
            [174, 207, 200]
        ];
        var step = 0;
        var colorIndices = [0, 1, 2, 3];
        var gradientSpeed = 0.002;

        var sineWaves = new SineWaves({
            el: wavesElement,
            speed: 4,
            width: function() {
                return window.innerWidth;
            },
            height: function() {
                return window.innerHeight;
            },
            ease: 'SineInOut',
            wavesWidth: '70%',
            waves: [
                { timeModifier: 4, lineWidth: 1, amplitude: -25, wavelength: 25 },
                { timeModifier: 2, lineWidth: 2, amplitude: -50, wavelength: 50 },
                { timeModifier: 1, lineWidth: 1, amplitude: -100, wavelength: 100 },
                { timeModifier: 0.5, lineWidth: 1, amplitude: -200, wavelength: 200 },
                { timeModifier: 0.25, lineWidth: 2, amplitude: -400, wavelength: 400 }
            ]
        });

        function updateGradient() {
            if (!document.body.contains(wavesElement)) {
                return;
            }

            var isLight = document.body.classList.contains('light-theme');
            var palette = isLight ? lightColors : colors;
            var currentLeftIndex = colorIndices[0] % palette.length;
            var nextLeftIndex = colorIndices[1] % palette.length;
            var currentRightIndex = colorIndices[2] % palette.length;
            var nextRightIndex = colorIndices[3] % palette.length;
            var currentLeft = palette[currentLeftIndex];
            var nextLeft = palette[nextLeftIndex];
            var currentRight = palette[currentRightIndex];
            var nextRight = palette[nextRightIndex];
            var inverseStep = 1 - step;
            var color1 = 'rgb(' + interpolateColor(currentLeft, nextLeft, inverseStep) + ')';
            var color2 = 'rgb(' + interpolateColor(currentRight, nextRight, inverseStep) + ')';

            wavesElement.style.background = 'linear-gradient(90deg, ' + color1 + ', ' + color2 + ')';

            var pulsePosition = (Math.sin(Date.now() / 1200) + 1) / 2;
            var pulseWidth = 0.12;
            var gradient = sineWaves.ctx.createLinearGradient(0, 0, sineWaves.width, 0);
            var waveColors = isLight ? {
                base: 'rgba(255, 255, 255, 0.25)',
                edge: 'rgba(255, 255, 255, 0.4)',
                pulse: 'rgba(255, 255, 255, 0.95)',
                glow: 'rgba(255, 255, 255, 0.25)'
            } : {
                base: 'rgba(255, 255, 255, 0.25)',
                edge: 'rgba(255, 255, 255, 0.4)',
                pulse: 'rgba(255, 255, 255, 0.95)',
                glow: 'rgba(255, 255, 255, 0.25)'
            };

            gradient.addColorStop(0, waveColors.base);
            gradient.addColorStop(Math.max(0, pulsePosition - pulseWidth), waveColors.base);
            gradient.addColorStop(Math.max(0, pulsePosition - pulseWidth * 0.4), waveColors.edge);
            gradient.addColorStop(pulsePosition, waveColors.pulse);
            gradient.addColorStop(Math.min(1, pulsePosition + pulseWidth * 0.4), waveColors.edge);
            gradient.addColorStop(Math.min(1, pulsePosition + pulseWidth), waveColors.base);
            gradient.addColorStop(1, waveColors.base);
            sineWaves.waves.forEach(function(wave) {
                wave.strokeStyle = gradient;
            });

            var pulse = (Math.sin(Date.now() / 380) + 1) / 2;
            sineWaves.ctx.shadowColor = waveColors.glow;
            sineWaves.ctx.shadowBlur = (1 + pulse * 4) * sineWaves.dpr;
            sineWaves.ctx.globalAlpha = 0.76 + pulse * 0.2;

            step += gradientSpeed;
            if (step >= 1) {
                step %= 1;
                colorIndices[0] = nextLeftIndex;
                colorIndices[2] = nextRightIndex;
                colorIndices[1] = isLight ? (nextLeftIndex + 1) % palette.length : nextColorIndex(nextLeftIndex, palette.length);
                colorIndices[3] = isLight ? (nextRightIndex + 1) % palette.length : nextColorIndex(nextRightIndex, palette.length);
            }

            window.setTimeout(updateGradient, 10);
        }

        function interpolateColor(from, to, amount) {
            return [0, 1, 2].map(function(index) {
                return Math.round(amount * from[index] + (1 - amount) * to[index]);
            }).join(',');
        }

        function nextColorIndex(current, length) {
            return (current + Math.floor(1 + Math.random() * (length - 1))) % length;
        }

        updateGradient();
    }
})();

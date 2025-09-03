// Построитель графиков математических функций
class FunctionPlotter {
    constructor() {
        // Масштаб: 1 единица = 100 пикселей
        this.scale = 100;
        // Начальная точка (0,0) в пикселях
        this.originX = 200;
        this.originY = 600;
        // Цвета для разных функций
        this.colors = ['#ff0000', '#0066ff', '#00ff00', '#ff6600', '#9900ff', '#ff0099', '#00ffff'];
        this.currentColorIndex = 0;
        // Список построенных функций
        this.plottedFunctions = [];
    }

    // Преобразование математических координат в пиксели
    mathToPixel(x, y) {
        const pixelX = this.originX + (x * this.scale);
        const pixelY = this.originY - (y * this.scale);
        return { x: pixelX, y: pixelY };
    }

    // Парсинг и вычисление математической функции
    evaluateFunction(expression, x) {
        try {
            // Заменяем математические операторы для JavaScript
            let jsExpression = expression
                .replace(/\^/g, '**')  // x^2 -> x**2
                .replace(/sqrt/g, 'Math.sqrt')  // sqrt(x) -> Math.sqrt(x)
                .replace(/sin/g, 'Math.sin')    // sin(x) -> Math.sin(x)
                .replace(/cos/g, 'Math.cos')    // cos(x) -> Math.cos(x)
                .replace(/tan/g, 'Math.tan')    // tan(x) -> Math.tan(x)
                .replace(/exp/g, 'Math.exp')    // exp(x) -> Math.exp(x)
                .replace(/log/g, 'Math.log')    // log(x) -> Math.log(x)
                .replace(/ln/g, 'Math.log')     // ln(x) -> Math.log(x)
                .replace(/π/g, 'Math.PI')       // π -> Math.PI
                .replace(/pi/g, 'Math.PI');     // pi -> Math.PI

            // Создаем функцию с переменной x
            const func = new Function('x', `return ${jsExpression};`);
            return func(x);
        } catch (error) {
            console.error('Ошибка при вычислении функции:', error);
            return null;
        }
    }

    // Генерация точек для функции
    generateFunctionPoints(expression, minX = -8, maxX = 8, step = 0.02) {
        const points = [];

        for (let x = minX; x <= maxX; x += step) {
            const y = this.evaluateFunction(expression, x);

            // Проверяем, что y - валидное число и не бесконечность
            if (y !== null && isFinite(y) && !isNaN(y)) {
                // Ограничиваем y разумными пределами для отображения
                const limitedY = Math.max(-10, Math.min(10, y));
                const pixel = this.mathToPixel(x, limitedY);
                points.push({ x: pixel.x, y: pixel.y, mathX: x, mathY: y });
            }
        }

        return points;
    }

    // Преобразование точек в SVG path
    pointsToSVGPath(points) {
        if (points.length === 0) return '';

        let path = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            path += ` L ${points[i].x} ${points[i].y}`;
        }
        return path;
    }

    // Получение цвета для функции
    getNextColor() {
        const color = this.colors[this.currentColorIndex];
        this.currentColorIndex = (this.currentColorIndex + 1) % this.colors.length;
        return color;
    }

    // Построение графика функции
    plotFunction(expression) {
        try {
            // Генерируем точки для функции
            const points = this.generateFunctionPoints(expression);

            if (points.length === 0) {
                console.log(`Пропускаю функцию "${expression}" - не удалось сгенерировать точки`);
                return;
            }

            // Проверяем, что есть достаточно точек для построения графика
            if (points.length < 50) {
                console.log(`Пропускаю функцию "${expression}" - недостаточно точек для графика`);
                return;
            }

            // Получаем цвет
            const color = this.getNextColor();

            // Создаем SVG path элемент
            const pathData = this.pointsToSVGPath(points);
            const functionId = `function-${Date.now()}`;

            const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            pathElement.setAttribute('id', functionId);
            pathElement.setAttribute('class', 'math-function');
            pathElement.setAttribute('d', pathData);
            pathElement.setAttribute('fill', 'none');
            pathElement.setAttribute('stroke', color);
            pathElement.setAttribute('stroke-width', '3');
            pathElement.setAttribute('opacity', '0.8');
            pathElement.setAttribute('stroke-linecap', 'round');
            pathElement.setAttribute('stroke-linejoin', 'round');

            // Calculate path length for animation
            const pathLength = pathElement.getTotalLength();
            pathElement.setAttribute('stroke-dasharray', pathLength);
            pathElement.setAttribute('stroke-dashoffset', pathLength);

            // Добавляем функцию в SVG
            const functionCurves = document.getElementById('function-curves');
            functionCurves.appendChild(pathElement);

            // Start animation after a small delay
            setTimeout(() => {
                // Create a keyframe animation that uses the actual path length
                const animationName = `drawCurve-${functionId}`;
                const style = document.createElement('style');
                style.textContent = `
                    @keyframes ${animationName} {
                        0% {
                            stroke-dashoffset: ${pathLength};
                            opacity: 0;
                        }
                        10% {
                            opacity: 1;
                        }
                        100% {
                            stroke-dashoffset: 0;
                        }
                    }
                `;
                document.head.appendChild(style);

                pathElement.style.animation = `${animationName} 2s ease-in-out forwards`;
            }, 100);

            // Check if function intersects with hero circle div
            setTimeout(() => {
                this.checkHeroVisualIntersection(functionId);
            }, 2100); // After animation completes

                    // Подпись функции убрана

            // Сохраняем информацию о функции
            this.plottedFunctions.push({
                id: functionId,
                expression: expression,
                color: color,
                originalColor: color, // Сохраняем оригинальный цвет
                points: points
            });

            console.log(`График функции "${expression}" построен с ${points.length} точками`);

        } catch (error) {
            console.error('Ошибка при построении графика:', error);
            alert('Ошибка при построении графика. Проверьте синтаксис функции.');
        }
    }



    // Очистка всех функций
    clearFunctions() {
        // Очищаем SVG элементы
        const functionCurves = document.getElementById('function-curves');
        // Подписи функций убраны

        functionCurves.innerHTML = '';

        // Очищаем динамически созданные стили анимации
        const existingStyles = document.querySelectorAll('style');
        existingStyles.forEach(style => {
            if (style.textContent.includes('drawCurve-')) {
                style.remove();
            }
        });

        // Сбрасываем список функций
        this.plottedFunctions = [];
        this.currentColorIndex = 0;

        // Обновляем счетчик функций в интерфейсе
        const functionCount = document.getElementById('function-count');
        if (functionCount) {
            functionCount.textContent = 'Графиков: 0/3';
        }

        console.log('Все графики очищены');

        // After clearing all functions, we don't need to check intersections
        // since there are no functions left
    }

    // Check if function curve intersects with hero visual circle
    checkHeroVisualIntersection(functionId) {
        const pathElement = document.getElementById(functionId);
        const heroVisual = document.querySelector('.hero-visual');
        const heroCircle = document.querySelector('.hero-circle');

        if (!pathElement || !heroVisual || !heroCircle) return;

        // Get hero circle properties (position relative to viewport)
        const heroCircleRect = heroCircle.getBoundingClientRect();
        const functionPlotterRect = document.querySelector('.function-plotter').getBoundingClientRect();

        // Calculate circle center relative to function plotter
        const circleCenterX = heroCircleRect.left + heroCircleRect.width / 2 - functionPlotterRect.left;
        const circleCenterY = heroCircleRect.top + heroCircleRect.height / 2 - functionPlotterRect.top;
        const circleRadius = Math.min(heroCircleRect.width, heroCircleRect.height) / 2;

        // Get path points
        const points = this.plottedFunctions.find(f => f.id === functionId)?.points;
        if (!points) return;

        let intersects = false;

        // Check if any point of the function is inside the circle
        let pointsInside = 0;
        let pointsOutside = 0;
        const totalPoints = points.length;

        for (const point of points) {
            const distance = Math.sqrt(
                Math.pow(point.x - circleCenterX, 2) +
                Math.pow(point.y - circleCenterY, 2)
            );

            // Точка строго внутри круга (с отступом от границы для точности)
            if (distance < circleRadius * 0.9) {
                pointsInside++;
            } else {
                pointsOutside++;
            }
        }

        // Инвертировать только если большинство точек (70%) внутри круга
        // и есть хотя бы одна точка внутри
        if (pointsInside > 0 && (pointsInside / totalPoints) >= 0.7) {
            intersects = true;
            console.log(`Функция ${functionId}: ${pointsInside}/${totalPoints} точек внутри круга`);
        } else {
            // Если кривая вышла из круга, вернуть исходный цвет
            this.restoreOriginalColor(functionId);
        }

        if (intersects) {
            this.invertFunctionColor(functionId);
            console.log(`Функция ${functionId} внутри hero visual circle - цвет инвертирован`);
        }
    }

    // Invert function color
    invertFunctionColor(functionId) {
        const pathElement = document.getElementById(functionId);
        if (!pathElement) return;

        const currentColor = pathElement.getAttribute('stroke');
        const invertedColor = this.invertColor(currentColor);

        // Smooth color transition
        pathElement.style.transition = 'stroke 1s ease-in-out';
        pathElement.setAttribute('stroke', invertedColor);

        // Also update color in plotted functions array
        const funcIndex = this.plottedFunctions.findIndex(f => f.id === functionId);
        if (funcIndex !== -1) {
            this.plottedFunctions[funcIndex].color = invertedColor;
        }

        // Обновление цвета подписей убрано
    }

    // Invert color (hex to inverted hex)
    invertColor(hexColor) {
        // Remove # if present
        const color = hexColor.replace('#', '');

        // Parse hex to RGB
        const r = parseInt(color.substr(0, 2), 16);
        const g = parseInt(color.substr(2, 2), 16);
        const b = parseInt(color.substr(4, 2), 16);

        // Invert RGB values
        const invertedR = 255 - r;
        const invertedG = 255 - g;
        const invertedB = 255 - b;

        // Convert back to hex
        const invertedHex = '#' +
            invertedR.toString(16).padStart(2, '0') +
            invertedG.toString(16).padStart(2, '0') +
            invertedB.toString(16).padStart(2, '0');

        return invertedHex;
    }

    // Restore original function color
    restoreOriginalColor(functionId) {
        const func = this.plottedFunctions.find(f => f.id === functionId);
        if (!func || !func.originalColor) return;

        const pathElement = document.getElementById(functionId);
        if (!pathElement) return;

        const currentColor = pathElement.getAttribute('stroke');

        // Если цвет уже инвертирован, вернуть к исходному
        if (currentColor !== func.originalColor) {
            // Smooth color transition back to original
            pathElement.style.transition = 'stroke 1s ease-in-out';
            pathElement.setAttribute('stroke', func.originalColor);

            // Also update color in plotted functions array
            func.color = func.originalColor;

            // Обновление цвета подписей убрано

            console.log(`Функция ${functionId} вернулась к исходному цвету ${func.originalColor}`);
        }
    }

    // Удаление конкретной функции по ID
    removeFunction(functionId) {
        const functionElement = document.getElementById(functionId);
        if (functionElement) {
            functionElement.remove();
        }

        // Удаляем из списка
        this.plottedFunctions = this.plottedFunctions.filter(f => f.id !== functionId);

        // After removing a function, check intersection for remaining functions
        setTimeout(() => {
            this.plottedFunctions.forEach(func => {
                this.checkHeroVisualIntersection(func.id);
            });
        }, 100);

        console.log(`Функция ${functionId} удалена`);
    }

    // Получение информации о построенных функциях
    getPlottedFunctions() {
        return this.plottedFunctions;
    }

    // Экспорт данных функции в JSON
    exportFunctionData(functionId) {
        const func = this.plottedFunctions.find(f => f.id === functionId);
        if (!func) return null;

        return {
            expression: func.expression,
            color: func.color,
            points: func.points.map(p => ({ x: p.mathX, y: p.mathY }))
        };
    }
}

// Экспорт для использования в HTML
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FunctionPlotter;
} else {
    window.FunctionPlotter = FunctionPlotter;
}
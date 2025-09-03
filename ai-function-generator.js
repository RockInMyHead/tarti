// Генератор случайных математических функций с помощью OpenAI
class AIFunctionGenerator {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.openai.com/v1/chat/completions';
    }

    // Генерация случайной математической функции
    async generateRandomFunction() {
        const prompt = `Сгенерируй случайную математическую функцию для построения графика. Функция должна быть:
1. Интересной и визуально привлекательной
2. Использовать только базовые математические операции
3. Поддерживать область определения x от -10 до 10
4. Быть вычислимой в JavaScript (использовать синтаксис JS)

Примеры функций:
- sin(x) * cos(x)
- x^3 - 2*x + 1
- sqrt(abs(x)) + sin(x)
- exp(-x^2/2) * 2
- sin(x) + cos(2*x) + sin(3*x)
- x^2 * sin(x)
- (x^2 - 4) / (x^2 + 1)
- abs(x) + sin(x^2)
- x^4 - 3*x^2 + 2
- sin(x) * exp(-abs(x))

Ответ должен быть в формате JSON:
{
  "expression": "математическое выражение",
  "description": "краткое описание функции на русском языке"
}`;

        try {
            const response = await fetch(this.baseURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 200,
                    temperature: 0.9
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const content = data.choices[0].message.content;

            // Парсинг JSON из ответа
            const functionData = JSON.parse(content);

            // Валидация ответа
            if (!functionData.expression || !functionData.description) {
                throw new Error('Некорректный формат ответа от AI');
            }

            console.log('Сгенерированная функция:', functionData);
            return functionData;

        } catch (error) {
            console.error('Ошибка при генерации функции:', error);

            // Fallback - возвращаем случайную функцию из предопределенного списка
            const fallbackFunctions = [
                { expression: 'x^2', description: 'Квадратичная функция - парабола' },
                { expression: 'sin(x)', description: 'Синусоидальная волна' },
                { expression: 'cos(x)', description: 'Косинусоидальная волна' },
                { expression: 'sqrt(abs(x))', description: 'Квадратный корень из абсолютного значения x' },
                { expression: 'x^3', description: 'Кубическая функция' },
                { expression: 'exp(-x^2)', description: 'Гауссово распределение' },
                { expression: 'sin(x) * cos(x)', description: 'Произведение синуса и косинуса' },
                { expression: 'x^2 * sin(x)', description: 'Квадратичная функция умноженная на синус' },
                { expression: 'abs(x)', description: 'Абсолютное значение x' },
                { expression: 'sin(2*x) + cos(3*x)', description: 'Сумма гармоник' },
                { expression: '(x^2 - 4) / (x^2 + 1)', description: 'Рациональная функция' },
                { expression: 'x^4 - 3*x^2 + 2', description: 'Четвертая степень' },
                { expression: 'sin(x) + cos(2*x) + sin(3*x)', description: 'Сумма гармонических функций' },
                { expression: 'exp(-x^2) * sin(5*x)', description: 'Модулированная экспонента' },
                { expression: 'abs(x) + sin(x^2)', description: 'Абсолютное значение с квадратичным синусом' }
            ];

            const randomIndex = Math.floor(Math.random() * fallbackFunctions.length);
            console.log('Используем fallback функцию:', fallbackFunctions[randomIndex]);
            return fallbackFunctions[randomIndex];
        }
    }

    // Генерация функции с определенной сложностью
    async generateFunctionByComplexity(complexity = 'medium') {
        const complexityPrompts = {
            simple: 'Сгенерируй простую математическую функцию (линейная, квадратичная, тригонометрическая)',
            medium: 'Сгенерируй функцию средней сложности (комбинация операций, несколько функций)',
            complex: 'Сгенерируй сложную функцию (множество операций, композиция функций)'
        };

        const prompt = `${complexityPrompts[complexity] || complexityPrompts.medium}

Функция должна быть вычислимой в JavaScript.

Ответ в формате JSON:
{
  "expression": "математическое выражение",
  "description": "краткое описание на русском"
}`;

        try {
            const response = await fetch(this.baseURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 200,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const content = data.choices[0].message.content;
            const functionData = JSON.parse(content);

            if (!functionData.expression || !functionData.description) {
                throw new Error('Некорректный формат ответа от AI');
            }

            return functionData;

        } catch (error) {
            console.error('Ошибка при генерации функции по сложности:', error);

            // Fallback функции по сложности
            const fallbackByComplexity = {
                simple: [
                    { expression: 'x', description: 'Линейная функция' },
                    { expression: 'x^2', description: 'Парабола' },
                    { expression: 'sin(x)', description: 'Синус' }
                ],
                medium: [
                    { expression: 'x^2 + 2*x + 1', description: 'Полный квадрат' },
                    { expression: 'sin(x) * cos(x)', description: 'Произведение тригонометрических функций' },
                    { expression: 'sqrt(x^2 + 1)', description: 'Гипербола' }
                ],
                complex: [
                    { expression: 'sin(x) + cos(2*x) + sin(3*x)', description: 'Сумма гармоник' },
                    { expression: 'exp(-x^2) * sin(5*x)', description: 'Модулированная экспонента' },
                    { expression: '(x^2 - 4) / (x^2 + 1)', description: 'Рациональная функция' }
                ]
            };

            const functions = fallbackByComplexity[complexity] || fallbackByComplexity.medium;
            const randomIndex = Math.floor(Math.random() * functions.length);
            return functions[randomIndex];
        }
    }
}

// Экспорт для использования в HTML
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIFunctionGenerator;
} else {
    window.AIFunctionGenerator = AIFunctionGenerator;
}
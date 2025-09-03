#!/usr/bin/env python3
"""
Сервер для голосового чата с OpenAI и Eleven Labs
Интегрированная система чата с ИИ и голосовым синтезом
"""

import os
import json
import requests
import io
from flask import Flask, request, jsonify, send_from_directory, Response
from flask_cors import CORS
import openai
from elevenlabs import generate, set_api_key, voices

app = Flask(__name__)
CORS(app)

# Конфигурация API ключей
try:
    from config import OPENAI_API_KEY, ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID
except ImportError:
    # Fallback на переменные окружения
    OPENAI_API_KEY = os.getenv('OPENAI_API_KEY', 'your-openai-api-key-here')
    ELEVENLABS_API_KEY = os.getenv('ELEVENLABS_API_KEY', 'your-elevenlabs-api-key-here')
    ELEVENLABS_VOICE_ID = os.getenv('ELEVENLABS_VOICE_ID', '21m00Tcm4TlvDq8ikWAM')

# Настройка Eleven Labs
set_api_key(ELEVENLABS_API_KEY)

# OpenAI клиент
openai_client = openai.OpenAI(api_key=OPENAI_API_KEY)

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/chat.html')
def chat():
    return send_from_directory('.', 'chat.html')

@app.route('/styles.css')
def styles():
    return send_from_directory('.', 'styles.css')

@app.route('/function-plotter.js')
def function_plotter():
    return send_from_directory('.', 'function-plotter.js')

@app.route('/ai-function-generator.js')
def ai_function_generator():
    return send_from_directory('.', 'ai-function-generator.js')

@app.route('/script.js')
def script():
    return send_from_directory('.', 'script.js')

@app.route('/favicon.ico')
def favicon():
    return send_from_directory('.', 'favicon.ico')

@app.route('/image.png')
def image():
    return send_from_directory('.', 'image.png')

@app.route('/image copy.png')
def image_copy():
    return send_from_directory('.', 'image copy.png')

@app.route('/image copy 2.png')
def image_copy_2():
    return send_from_directory('.', 'image copy 2.png')

@app.route('/api/chat', methods=['POST'])
def chat_api():
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({'error': 'Сообщение не может быть пустым'}), 400
        
        # Используем новый OpenAI клиент
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "Ты - дружелюбный и полезный ассистент. Отвечай кратко и по делу на русском языке."
                },
                {
                    "role": "user",
                    "content": user_message
                }
            ],
            max_tokens=150,
            temperature=0.7
        )

        bot_response = response.choices[0].message.content
        return jsonify({'response': bot_response})
            
    except Exception as e:
        print(f"Server error: {str(e)}")
        return jsonify({'error': 'Внутренняя ошибка сервера'}), 500


@app.route('/api/voice-chat', methods=['POST'])
def voice_chat_api():
    """Голосовой чат: текст -> OpenAI -> голос через Eleven Labs"""
    try:
        data = request.get_json()
        user_message = data.get('message', '')

        if not user_message:
            return jsonify({'error': 'Сообщение не может быть пустым'}), 400

        # Получаем ответ от OpenAI
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "Ты - дружелюбный голосовой ассистент. Отвечай кратко и естественно, как будто говоришь с человеком. Используй разговорный стиль."
                },
                {
                    "role": "user",
                    "content": user_message
                }
            ],
            max_tokens=100,
            temperature=0.8
        )

        text_response = response.choices[0].message.content

        # Генерируем голос через Eleven Labs
        try:
            audio = generate(
                text=text_response,
                voice=ELEVENLABS_VOICE_ID,
                model="eleven_monolingual_v1"
            )

            # Возвращаем как base64 для фронтенда
            import base64
            audio_base64 = base64.b64encode(audio).decode('utf-8')

            return jsonify({
                'text_response': text_response,
                'audio_base64': audio_base64
            })

        except Exception as voice_error:
            print(f"Eleven Labs error: {str(voice_error)}")
            # Возвращаем только текст, если голос не сработал
            return jsonify({
                'text_response': text_response,
                'error': 'Голосовой синтез недоступен'
            })

    except Exception as e:
        print(f"Voice chat error: {str(e)}")
        return jsonify({'error': 'Ошибка голосового чата'}), 500


@app.route('/api/sales-ai', methods=['POST'])
def sales_ai_api():
    """ИИ-продавец: персональный ассистент по продажам"""
    try:
        data = request.get_json()
        user_message = data.get('message', '')
        category = data.get('category', '')
        mode = data.get('mode', 'consultant')
        custom_prompt = data.get('prompt', '')
        history = data.get('history', [])

        if not user_message:
            return jsonify({'error': 'Сообщение не может быть пустым'}), 400

        # Создаем контекст для ИИ-продавца
        system_context = f"""Ты - профессиональный ИИ-ассистент по продажам в режиме "{mode.upper()}".
Твоя задача - помогать в продажах, используя современные техники и стратегии.

{custom_prompt}

ВАЖНЫЕ ПРАВИЛА:
- Будь всегда вежлив и профессионален
- Используй техники убеждения этично
- Стремись к взаимной выгоде
- Предлагай конкретные решения
- Мотивируй к действию

Отвечай на русском языке, используй разговорный стиль, но оставайся профессионалом."""

        # Формируем историю сообщений
        messages = [{"role": "system", "content": system_context}]

        # Добавляем историю разговора (последние сообщения)
        for msg in history[-10:]:  # Максимум 10 последних сообщений
            if msg.get('role') and msg.get('content'):
                messages.append({
                    "role": msg['role'],
                    "content": msg['content']
                })

        # Добавляем текущее сообщение пользователя
        messages.append({
            "role": "user",
            "content": f"{user_message}{f' (Категория: {category})' if category else ''}"
        })

        # Получаем ответ от OpenAI
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=800,
            temperature=0.7
        )

        ai_response = response.choices[0].message.content

        # Проверяем, запрошен ли голосовой синтез
        voice_requested = data.get('voice', False)

        if voice_requested and ELEVENLABS_API_KEY and ELEVENLABS_API_KEY != 'your-elevenlabs-api-key-here':
            try:
                # Генерируем голос через Eleven Labs
                audio = generate(
                    text=ai_response,
                    voice=ELEVENLABS_VOICE_ID,
                    model="eleven_monolingual_v1"
                )

                # Возвращаем как base64 для фронтенда
                import base64
                audio_base64 = base64.b64encode(audio).decode('utf-8')

                return jsonify({
                    'response': ai_response,
                    'audio_base64': audio_base64,
                    'mode': mode,
                    'category': category
                })
            except Exception as voice_error:
                print(f"Sales voice error: {str(voice_error)}")
                # Возвращаем только текст, если голос не сработал
                return jsonify({
                    'response': ai_response,
                    'voice_error': 'Голосовой синтез временно недоступен',
                    'mode': mode,
                    'category': category
                })

        return jsonify({
            'response': ai_response,
            'mode': mode,
            'category': category
        })

    except Exception as e:
        print(f"Sales AI error: {str(e)}")
        return jsonify({'error': 'Ошибка ИИ-продавца'}), 500


@app.route('/api/sales-stats', methods=['GET'])
def get_sales_stats():
    """Получить статистику продаж (заглушка для будущей реализации)"""
    return jsonify({
        'total_clients': 0,
        'total_sales': 0,
        'conversion_rate': 0,
        'top_products': [],
        'recent_activities': []
    })


@app.route('/api/voices', methods=['GET'])
def get_voices():
    """Получить список доступных голосов Eleven Labs"""
    try:
        voices_list = voices()
        return jsonify({'voices': voices_list})
    except Exception as e:
        print(f"Get voices error: {str(e)}")
        return jsonify({'error': 'Не удалось получить список голосов'}), 500


@app.route('/voice-chat.html')
def voice_chat():
    return send_from_directory('.', 'voice-chat.html')

@app.route('/sales-ai-chat.html')
def sales_ai_chat():
    return send_from_directory('.', 'sales-ai-chat.html')


if __name__ == '__main__':
    print("🚀 Запуск сервера ИИ-ассистентов...")
    print("📝 Убедитесь, что установлены API ключи OpenAI и Eleven Labs")
    print("💬 Общий чат: http://localhost:8000/chat.html")
    print("🎤 Голосовой чат: http://localhost:8000/voice-chat.html")
    print("🎯 ИИ-Продавец: http://localhost:8000/sales-ai-chat.html")
    print("🌐 Сервер доступен по адресу: http://localhost:8000")

    app.run(debug=True, host='0.0.0.0', port=8000) 
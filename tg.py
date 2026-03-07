import requests

def check_telegram_bot_token(token):
    url = f"https://api.telegram.org/bot{token}/getMe"

    try:
        response = requests.get(url)
        data = response.json()

        if data.get("ok"):
            bot_info = data["result"]
            print("✅ Token is valid.")
            print("🤖 Bot Information:")
            print(f"   - ID: {bot_info['id']}")
            print(f"   - First Name: {bot_info['first_name']}")
            print(f"   - Username: @{bot_info['username']}")
            print(f"   - Can Join Groups: {bot_info.get('can_join_groups', 'Unknown')}")
            print(f"   - Can Read All Group Messages: {bot_info.get('can_read_all_group_messages', 'Unknown')}")
            print(f"   - Supports Inline Queries: {bot_info.get('supports_inline_queries', 'Unknown')}")
        else:
            print("❌ Invalid token or request failed.")
            print(f"Error: {data.get('description', 'No description available')}")
    except Exception as e:
        print(f"❌ An error occurred: {str(e)}")

# Replace this with your token
bot_token = "7238042873:AAG6fzTQqhI7y1Is0tTGC1Vic8Z697uh4_0"
check_telegram_bot_token(bot_token)

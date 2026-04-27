async function generateDietPlan(data, apiKey) {
    // Context rules for the prompt based on user input
    let contextRules = `Strictly follow the user's diet preference: ${data.dietType}. `;
    if (data.budget < 400) {
        contextRules += "The budget is low, so provide cheap, affordable, and culturally relevant Indian meals. ";
    }
    if (data.lifestyle === "Eating Outside") {
        contextRules += "The user eats outside often, so suggest healthy outside food options or restaurant choices that fit the goals. ";
    } else {
        contextRules += "The user prefers home-cooked meals. ";
    }

    const systemPrompt = `You are a professional Indian nutritionist. Generate practical, affordable, culturally relevant meal plans. Respond ONLY in valid JSON. No markdown. No explanation outside JSON.
    
Context rules: ${contextRules}`;

    const userPrompt = `Age: ${data.age}, Height: ${data.height}cm, Weight: ${data.weight}kg, BMI: ${data.bmi} (${data.bmiCategory}), Goal: ${data.goal}, Diet: ${data.dietType}, Budget: ₹${data.budget}/day, Lifestyle: ${data.lifestyle}. 
Return this exact JSON format: 
{ 
  "healthSummary": "string", 
  "meals": { 
    "breakfast": { "name": "string", "calories": number, "items": ["string"] }, 
    "lunch": { "name": "string", "calories": number, "items": ["string"] }, 
    "dinner": { "name": "string", "calories": number, "items": ["string"] } 
  }, 
  "totalCalories": number, 
  "groceryList": ["string"], 
  "explanation": "string", 
  "motivation": "string" 
}`;

    // If no API key is provided, return a mock response for testing
    if (!apiKey) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    healthSummary: `Based on your BMI of ${data.bmi} (${data.bmiCategory}), a daily intake of 1800 kcal will help you achieve your goal of ${data.goal.toLowerCase()}.`,
                    meals: {
                        breakfast: {
                            name: "Oats & Banana Smoothie",
                            calories: 350,
                            items: ["Oats (40g)", "1 Banana", "Milk (200ml)", "Chia seeds"]
                        },
                        lunch: {
                            name: "Dal Rice with Mixed Veg Sabzi",
                            calories: 600,
                            items: ["Brown Rice (100g)", "Yellow Dal (1 bowl)", "Mixed Vegetables (100g)", "Cucumber Salad"]
                        },
                        dinner: {
                            name: "Paneer/Tofu Wrap",
                            calories: 450,
                            items: ["Whole wheat roti (2)", "Paneer/Tofu (100g)", "Mint Chutney", "Onions"]
                        }
                    },
                    totalCalories: 1400,
                    groceryList: ["Oats", "Bananas", "Milk/Almond Milk", "Brown Rice", "Yellow Dal", "Mixed Veg", "Paneer/Tofu", "Whole wheat flour"],
                    explanation: "This plan focuses on high protein and complex carbs to keep you full and energized throughout the day.",
                    motivation: "Small daily improvements are the key to staggering long-term results. You've got this!"
                });
            }, 1500); // simulate network delay
        });
    }

    // Call Anthropic API
    try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": apiKey,
                "anthropic-version": "2023-06-01",
                "anthropic-dangerously-allow-browser": "true"
            },
            body: JSON.stringify({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1000,
                system: systemPrompt,
                messages: [{
                    role: "user",
                    content: userPrompt
                }]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        const content = result.content[0].text;
        
        // Parse the JSON string returned by the AI
        return JSON.parse(content);
    } catch (error) {
        console.error("Error generating diet plan:", error);
        throw error;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // --- Mobile Navbar Toggle ---
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }

    // --- Dashboard Logic ---
    const dietForm = document.getElementById('dietForm');
    if (dietForm) {
        const heightInput = document.getElementById('height');
        const weightInput = document.getElementById('weight');
        const bmiPreview = document.getElementById('bmiPreview');

        // BMI Calculation Helper
        const calculateBMI = () => {
            const heightCm = parseFloat(heightInput.value);
            const weightKg = parseFloat(weightInput.value);

            if (heightCm > 0 && weightKg > 0) {
                const heightM = heightCm / 100;
                const bmi = (weightKg / (heightM * heightM)).toFixed(1);
                
                let category = "Normal";
                let icon = "✓";
                let color = "var(--success)";

                if (bmi < 18.5) {
                    category = "Underweight";
                    icon = "⚠️";
                    color = "#E9C46A";
                } else if (bmi >= 25) {
                    category = "Overweight";
                    icon = "⚠️";
                    color = "#E76F51";
                }

                bmiPreview.textContent = `BMI: ${bmi} - ${category} ${icon}`;
                bmiPreview.style.color = color;
                
                return { bmi, category };
            }
            return null;
        };

        // Live update BMI
        heightInput.addEventListener('input', calculateBMI);
        weightInput.addEventListener('input', calculateBMI);

        // Form Submission
        dietForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const bmiData = calculateBMI();
            if (!bmiData) return;

            const apiKey = document.getElementById('apiKey').value.trim();
            const data = {
                age: document.getElementById('age').value,
                gender: document.getElementById('gender').value,
                height: document.getElementById('height').value,
                weight: document.getElementById('weight').value,
                goal: document.getElementById('goal').value,
                dietType: document.getElementById('dietType').value,
                budget: document.getElementById('budget').value,
                lifestyle: document.getElementById('lifestyle').value,
                bmi: bmiData.bmi,
                bmiCategory: bmiData.category
            };

            // UI State Management
            const emptyState = document.getElementById('emptyState');
            const loadingState = document.getElementById('loadingState');
            const resultsContent = document.getElementById('resultsContent');
            const generateBtn = document.getElementById('generateBtn');

            emptyState.style.display = 'none';
            resultsContent.style.display = 'none';
            loadingState.style.display = 'flex';
            generateBtn.disabled = true;
            generateBtn.textContent = 'Generating...';

            try {
                // Call API
                const result = await generateDietPlan(data, apiKey);
                
                // Populate UI
                document.getElementById('healthSummaryText').textContent = result.healthSummary;
                
                // Populate Meals
                const mealsContainer = document.getElementById('mealsContainer');
                mealsContainer.innerHTML = '';
                
                const mealKeys = ['breakfast', 'lunch', 'dinner'];
                let delay = 0;

                mealKeys.forEach((key) => {
                    const meal = result.meals[key];
                    if (meal) {
                        const mealEl = document.createElement('div');
                        mealEl.className = 'meal-card';
                        mealEl.style.opacity = '0';
                        mealEl.style.transform = 'translateY(10px)';
                        mealEl.style.transition = 'all 0.4s ease';
                        mealEl.style.transitionDelay = `${delay}ms`;

                        const itemsHtml = meal.items.map(item => `<li>${item}</li>`).join('');
                        
                        mealEl.innerHTML = `
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                <h4 style="text-transform: capitalize; color: var(--primary);">${key}</h4>
                                <span style="font-family: monospace; background: rgba(0,0,0,0.05); padding: 2px 6px; border-radius: 4px; font-size: 0.85rem;">${meal.calories} kcal</span>
                            </div>
                            <p style="font-weight: 600; margin-bottom: 0.5rem;">${meal.name}</p>
                            <ul style="list-style-position: inside; padding-left: 0.5rem; color: var(--text-muted); font-size: 0.95rem;">
                                ${itemsHtml}
                            </ul>
                        `;
                        mealsContainer.appendChild(mealEl);
                        
                        // Trigger animation after adding to DOM
                        setTimeout(() => {
                            mealEl.style.opacity = '1';
                            mealEl.style.transform = 'translateY(0)';
                        }, 50);

                        delay += 150;
                    }
                });

                // Total Calories (added to the end of meals)
                const totalCalEl = document.createElement('div');
                totalCalEl.style.textAlign = 'right';
                totalCalEl.style.marginTop = '1rem';
                totalCalEl.innerHTML = `<span style="background: var(--secondary); color: white; padding: 4px 12px; border-radius: 999px; font-weight: bold; font-size: 0.9rem;">Total Daily: ${result.totalCalories} kcal</span>`;
                mealsContainer.appendChild(totalCalEl);

                // Populate Grocery List
                const groceryList = document.getElementById('groceryList');
                groceryList.innerHTML = result.groceryList.map(item => `<li>${item}</li>`).join('');

                // Populate Explanation & Motivation
                document.getElementById('explanationText').textContent = result.explanation;
                document.getElementById('motivationText').textContent = `"${result.motivation}"`;

                // Handle Map Section visibility
                const mapSection = document.getElementById('mapSection');
                if (mapSection) {
                    if (data.lifestyle === "Eating Outside") {
                        mapSection.style.display = 'block';
                    } else {
                        mapSection.style.display = 'none';
                    }
                }

                // Show Results
                loadingState.style.display = 'none';
                resultsContent.style.display = 'block';

                // Save to localStorage for tracker
                const today = new Date().toISOString().split('T')[0];
                localStorage.setItem('nutriCurrentPlanDate', today);
                localStorage.setItem('nutriCurrentPlanData', JSON.stringify(result));

            } catch (error) {
                alert(`Failed to generate plan: ${error.message}`);
                emptyState.style.display = 'flex';
                loadingState.style.display = 'none';
            } finally {
                generateBtn.disabled = false;
                generateBtn.textContent = 'Generate Plan →';
            }
        });

        // Initialize BMI on load
        calculateBMI();
    }

    // --- Tracker Logic ---
    const markFollowedBtn = document.getElementById('markFollowedBtn');
    if (markFollowedBtn) {
        const streakCountEl = document.getElementById('streakCount');
        const streakBar = document.getElementById('streakBar');
        const streakEmoji = document.getElementById('streakEmoji');
        const lastTrackedText = document.getElementById('lastTrackedText');
        const streakMotivation = document.getElementById('streakMotivation');

        const updateStreakUI = () => {
            let streak = parseInt(localStorage.getItem('nutriStreak') || '0');
            const lastTracked = localStorage.getItem('nutriLastTracked');
            const today = new Date().toISOString().split('T')[0];

            // If missed a day, reset streak
            if (lastTracked) {
                const lastDate = new Date(lastTracked);
                const currDate = new Date(today);
                const diffTime = Math.abs(currDate - lastDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays > 1) {
                    streak = 0;
                    localStorage.setItem('nutriStreak', streak);
                }
            }

            streakCountEl.textContent = `${streak} Day${streak !== 1 ? 's' : ''}`;
            
            // Progress bar (cap at 30 days for visual)
            const progress = Math.min((streak / 30) * 100, 100);
            setTimeout(() => { streakBar.style.width = `${progress}%`; }, 100);

            if (streak === 0) {
                streakEmoji.textContent = '🌱';
                streakMotivation.textContent = "Start your journey today. Mark your diet as followed to begin your streak!";
            } else if (streak < 7) {
                streakEmoji.textContent = '🔥';
                streakMotivation.textContent = "Great start! Keep the momentum going.";
            } else if (streak < 30) {
                streakEmoji.textContent = '🌟';
                streakMotivation.textContent = "You're building an amazing habit! Stay consistent.";
            } else {
                streakEmoji.textContent = '👑';
                streakMotivation.textContent = "Unstoppable! You have truly mastered your diet.";
            }

            if (lastTracked === today) {
                markFollowedBtn.disabled = true;
                markFollowedBtn.textContent = '✅ Tracked for Today';
                markFollowedBtn.style.background = 'var(--success)';
                lastTrackedText.textContent = 'Great job! Come back tomorrow.';
            } else if (lastTracked) {
                lastTrackedText.textContent = `Last tracked: ${lastTracked}`;
            }
        };

        markFollowedBtn.addEventListener('click', () => {
            let streak = parseInt(localStorage.getItem('nutriStreak') || '0');
            const today = new Date().toISOString().split('T')[0];
            
            streak += 1;
            localStorage.setItem('nutriStreak', streak);
            localStorage.setItem('nutriLastTracked', today);
            
            updateStreakUI();
        });

        updateStreakUI();
    }

    // --- Family Logic ---
    const addFamilyForm = document.getElementById('addFamilyForm');
    if (addFamilyForm) {
        const memberNameInput = document.getElementById('memberName');
        const familyListContainer = document.getElementById('familyListContainer');
        const emptyFamilyState = document.getElementById('emptyFamilyState');

        const loadFamilyMembers = () => {
            const members = JSON.parse(localStorage.getItem('nutriFamily') || '[]');
            familyListContainer.innerHTML = '';

            if (members.length === 0) {
                emptyFamilyState.style.display = 'block';
            } else {
                emptyFamilyState.style.display = 'none';
                
                members.forEach((member, index) => {
                    const el = document.createElement('div');
                    el.className = 'glass-card family-card';
                    
                    let motivation = "Getting started 🌟";
                    if (member.streak >= 7) motivation = "On fire 🔥";
                    if (member.streak >= 30) motivation = "Legend 👑";

                    el.innerHTML = `
                        <div class="member-info">
                            <h4>${member.name}</h4>
                            <p class="text-muted" style="font-size: 0.9rem;">${motivation}</p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <div class="member-streak">
                                🔥 ${member.streak} Days
                            </div>
                            <button class="remove-btn" data-index="${index}" title="Remove">🗑️</button>
                        </div>
                    `;
                    familyListContainer.appendChild(el);
                });

                // Attach remove events
                document.querySelectorAll('.remove-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                        members.splice(idx, 1);
                        localStorage.setItem('nutriFamily', JSON.stringify(members));
                        loadFamilyMembers();
                    });
                });
            }
        };

        addFamilyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = memberNameInput.value.trim();
            if (name) {
                const members = JSON.parse(localStorage.getItem('nutriFamily') || '[]');
                members.push({ name, streak: 0 });
                localStorage.setItem('nutriFamily', JSON.stringify(members));
                memberNameInput.value = '';
                loadFamilyMembers();
            }
        });

        loadFamilyMembers();
    }

    // --- Global Reminder Logic ---
    const reminderTimeInput = document.getElementById('reminderTime');
    const saveReminderBtn = document.getElementById('saveReminderBtn');
    const reminderStatus = document.getElementById('reminderStatus');

    // Handle Reminder UI (only runs on tracker.html)
    if (reminderTimeInput && saveReminderBtn) {
        const savedTime = localStorage.getItem('nutriReminderTime');
        if (savedTime) {
            reminderTimeInput.value = savedTime;
            reminderStatus.textContent = `Reminder set for ${savedTime}`;
        }

        saveReminderBtn.addEventListener('click', () => {
            const timeVal = reminderTimeInput.value;
            if (timeVal) {
                localStorage.setItem('nutriReminderTime', timeVal);
                // Reset flag so it can fire today if set in the future
                localStorage.removeItem('nutriReminderFiredDate');
                reminderStatus.textContent = `Reminder set for ${timeVal}`;
            }
        });
    }

    // Check reminder globally every minute
    setInterval(() => {
        const savedTime = localStorage.getItem('nutriReminderTime');
        if (!savedTime) return;

        const now = new Date();
        const currentHours = String(now.getHours()).padStart(2, '0');
        const currentMinutes = String(now.getMinutes()).padStart(2, '0');
        const currentTime = `${currentHours}:${currentMinutes}`;

        if (currentTime === savedTime) {
            const todayDateStr = now.toISOString().split('T')[0];
            const firedDate = localStorage.getItem('nutriReminderFiredDate');
            
            // Only fire once per day
            if (firedDate !== todayDateStr) {
                alert("Time to follow your diet plan 💪");
                localStorage.setItem('nutriReminderFiredDate', todayDateStr);
            }
        }
    }, 60000); // Check every minute
});

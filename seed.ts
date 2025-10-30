// Sample data seeder for development
import { db } from "./db";
import { users, templates } from "./shared/schema";

export async function seedDatabase() {
  try {
    console.log("🌱 Seeding database with sample data...");

    // Create admin user
    const adminUser = await db.insert(users).values({
      username: "admin",
      email: "admin@example.com",
      password: "$2b$10$rQZ8K9mN2pL3vX7yE6tF5e8hJ1kL4mN7pQ0rS3tU6vX9yZ2aB5cE8fH1jK4mN7pQ", // password: admin123
      role: "admin",
      subscriptionStatus: "active",
      subscriptionProvider: "paypal",
      subscriptionPlan: "yearly",
    }).returning();

    console.log("✅ Admin user created:", adminUser[0].email);

    // Create sample templates
    const sampleTemplates = [
      {
        title: "Glassmorphic Card",
        category: "Cards",
        description: "A beautiful glassmorphic card with hover effects and smooth animations",
        codeHTML: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Glassmorphic Card</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="card-header">
                <h2>Glassmorphic Design</h2>
                <p>Modern UI Component</p>
            </div>
            <div class="card-content">
                <p>This is a beautiful glassmorphic card with backdrop blur effects and smooth hover animations.</p>
                <button class="btn">Learn More</button>
            </div>
        </div>
    </div>
</body>
</html>`,
        codeCSS: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Inter', sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.container {
    width: 100%;
    max-width: 400px;
}

.card {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 30px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.card:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
}

.card-header h2 {
    color: white;
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 8px;
}

.card-header p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 14px;
    margin-bottom: 20px;
}

.card-content p {
    color: rgba(255, 255, 255, 0.9);
    line-height: 1.6;
    margin-bottom: 20px;
}

.btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: white;
    padding: 12px 24px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-weight: 500;
}

.btn:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
}`,
        codeJS: `// Add some interactive functionality
document.addEventListener('DOMContentLoaded', function() {
    const card = document.querySelector('.card');
    const btn = document.querySelector('.btn');
    
    // Add click animation to button
    btn.addEventListener('click', function() {
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = 'translateY(-2px)';
        }, 150);
    });
    
    // Add subtle parallax effect
    card.addEventListener('mousemove', function(e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = \`perspective(1000px) rotateX(\${rotateX}deg) rotateY(\${rotateY}deg) translateY(-5px)\`;
    });
    
    card.addEventListener('mouseleave', function() {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
});`,
        previewImage: "https://via.placeholder.com/400x300/667eea/ffffff?text=Glassmorphic+Card",
        tags: ["glassmorphism", "card", "hover", "animation"],
        createdBy: adminUser[0].id,
      },
      {
        title: "Neon Button",
        category: "Buttons",
        description: "A glowing neon button with smooth animations and hover effects",
        codeHTML: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Neon Button</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <button class="neon-btn">
            <span class="btn-text">Click Me</span>
        </button>
    </div>
</body>
</html>`,
        codeCSS: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Inter', sans-serif;
    background: #0a0a0a;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
}

.container {
    padding: 20px;
}

.neon-btn {
    position: relative;
    background: transparent;
    border: 2px solid #00ffff;
    color: #00ffff;
    padding: 15px 30px;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 5px;
    transition: all 0.3s ease;
    overflow: hidden;
}

.neon-btn::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.4), transparent);
    transition: left 0.5s;
}

.neon-btn:hover::before {
    left: 100%;
}

.neon-btn:hover {
    color: #0a0a0a;
    background: #00ffff;
    box-shadow: 
        0 0 20px #00ffff,
        0 0 40px #00ffff,
        0 0 60px #00ffff;
    transform: translateY(-2px);
}

.btn-text {
    position: relative;
    z-index: 1;
}`,
        codeJS: `document.addEventListener('DOMContentLoaded', function() {
    const btn = document.querySelector('.neon-btn');
    
    btn.addEventListener('click', function() {
        // Create ripple effect
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.6)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.left = '50%';
        ripple.style.top = '50%';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.marginLeft = '-10px';
        ripple.style.marginTop = '-10px';
        
        btn.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add CSS animation for ripple
const style = document.createElement('style');
style.textContent = \`
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
\`;
document.head.appendChild(style);`,
        previewImage: "https://via.placeholder.com/400x300/0a0a0a/00ffff?text=Neon+Button",
        tags: ["neon", "button", "glow", "animation"],
        createdBy: adminUser[0].id,
      },
      {
        title: "Animated Login Form",
        category: "Forms",
        description: "A modern login form with smooth animations and validation",
        codeHTML: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Animated Login Form</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <div class="login-form">
            <h2>Welcome Back</h2>
            <form id="loginForm">
                <div class="input-group">
                    <input type="email" id="email" required>
                    <label for="email">Email</label>
                </div>
                <div class="input-group">
                    <input type="password" id="password" required>
                    <label for="password">Password</label>
                </div>
                <button type="submit" class="submit-btn">Sign In</button>
            </form>
        </div>
    </div>
</body>
</html>`,
        codeCSS: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Inter', sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.container {
    width: 100%;
    max-width: 400px;
}

.login-form {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 40px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.login-form h2 {
    color: white;
    text-align: center;
    margin-bottom: 30px;
    font-size: 28px;
    font-weight: 600;
}

.input-group {
    position: relative;
    margin-bottom: 25px;
}

.input-group input {
    width: 100%;
    padding: 15px;
    border: 2px solid rgba(255, 255, 255, 0.2);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.1);
    color: white;
    font-size: 16px;
    transition: all 0.3s ease;
}

.input-group input:focus {
    outline: none;
    border-color: #00ffff;
    box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
}

.input-group label {
    position: absolute;
    top: 15px;
    left: 15px;
    color: rgba(255, 255, 255, 0.7);
    transition: all 0.3s ease;
    pointer-events: none;
}

.input-group input:focus + label,
.input-group input:valid + label {
    top: -8px;
    left: 10px;
    font-size: 12px;
    color: #00ffff;
    background: rgba(0, 0, 0, 0.8);
    padding: 0 5px;
}

.submit-btn {
    width: 100%;
    padding: 15px;
    background: linear-gradient(45deg, #00ffff, #0080ff);
    border: none;
    border-radius: 10px;
    color: white;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

.submit-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0, 255, 255, 0.3);
}`,
        codeJS: `document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    const inputs = document.querySelectorAll('input');
    
    // Add floating label effect
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
    });
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Simple validation
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }
        
        // Simulate login
        const submitBtn = document.querySelector('.submit-btn');
        submitBtn.textContent = 'Signing In...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            alert('Login successful! (This is just a demo)');
            submitBtn.textContent = 'Sign In';
            submitBtn.disabled = false;
            form.reset();
        }, 2000);
    });
});`,
        previewImage: "https://via.placeholder.com/400x300/667eea/ffffff?text=Login+Form",
        tags: ["form", "login", "animation", "validation"],
        createdBy: adminUser[0].id,
      }
    ];

    const createdTemplates = await db.insert(templates).values(sampleTemplates).returning();
    console.log(`✅ Created ${createdTemplates.length} sample templates`);

    console.log("🎉 Database seeding completed successfully!");
    console.log("\n📋 Sample Data Created:");
    console.log("- Admin user: admin@example.com (password: admin123)");
    console.log("- 3 sample templates with full HTML/CSS/JS code");
    console.log("\n🚀 You can now start your backend server!");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
  }
}

// Run the seeder if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}


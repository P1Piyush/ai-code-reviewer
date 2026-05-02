#!/usr/bin/env node

const { execSync } = require('child_process');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const chalk = require('chalk');

async function run() {
    console.log(chalk.blue.bold('\n🤖 AI Code Reviewer\n'));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.log(chalk.red('❌ Error: GEMINI_API_KEY is missing.'));
        process.exit(1);
    }

    try {
        const diff = execSync('git diff').toString() || execSync('git diff --cached').toString();
        if (!diff) {
            console.log(chalk.yellow('✅ No changes detected to review.'));
            process.exit(0);
        }

        console.log(chalk.dim('Asking Gemini to review your code...'));

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

        const prompt = `Review this code diff for potential bugs, performance issues, or style improvements. Be critical but concise.\n\nDiff:\n${diff}`;

        const result = await model.generateContent(prompt);
        console.log(chalk.white(result.response.text()));

        console.log(chalk.green.bold('\n✅ Review complete.'));
    } catch (error) {
        console.log(chalk.red(`\n❌ Error: ${error.message}`));
    }
}

run();
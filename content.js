function parseExperienceItem(itemElement) {
    try {
        // 1. Get all paragraph elements within the primary meta block wrapper
        const paragraphs = itemElement.querySelectorAll('p');
        if (paragraphs.length === 0) return null;

        // 2. Extract Job Title (e.g., "Computer Vision Team Leader and Engineer")
        const title = paragraphs[0]?.textContent.trim() || "";

        // 3. Extract Company & Employment type (Split by " · ")
        const rawCompanyLine = paragraphs[1]?.textContent.trim() || "";
        const companyParts = rawCompanyLine.split('·').map(s => s.trim());
        const companyName = companyParts[0] || "";
        const employmentType = companyParts[1] || null;

        // 4. Extract Date Range & Duration (Split by " · ")
        const rawDurationLine = paragraphs[2]?.textContent.trim() || "";
        const durationParts = rawDurationLine.split('·').map(s => s.trim());
        const dateRange = durationParts[0] || "";
        const durationTotal = durationParts[1] ? durationParts[1].replace(/&nbsp;/g, ' ') : "";

        // 5. Extract Location metadata (e.g., "Gouvernorat Tunis, Tunisie · Hybride")
        const rawLocationLine = paragraphs[3]?.textContent.trim() || "";
        const locationParts = rawLocationLine.split('·').map(s => s.trim());
        const location = locationParts[0] || "";
        const workPlaceType = locationParts[1] || null; // e.g., "Hybride", "Sur site"

        // 6. Extract Description cleanly (cloning to remove the dynamic "... plus" text button)
        const descBox = itemElement.querySelector('[data-testid="expandable-text-box"]');
        let description = "";
        if (descBox) {
            const clone = descBox.cloneNode(true);
            const expandButton = clone.querySelector('button');
            if (expandButton) expandButton.remove();
            description = clone.textContent.trim();
        }

        // 7. Extract Embedded Skills link tags
        const skillsLink = itemElement.querySelector('a[href*="/skill-associations-details/"]');
        let skillsList = [];
        if (skillsLink) {
            // Strips visual icon layers and isolates raw string text
            const rawSkillsText = skillsLink.textContent.trim();
            skillsList = rawSkillsText.split(',').map(s => s.trim());
        }

        // Return the clean object structure
        return {
            title: title,
            company: companyName,
            employment_type: employmentType,
            dates: dateRange,
            total_duration: durationTotal,
            location: location,
            work_type: workPlaceType,
            description: description,
            skills: skillsList
        };

    } catch (error) {
        console.error("Error processing this item template node context:", error);
        return null;
    }
}

// 📩 Listen for requests from popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "get_scraped_data") {
        // Look for the experience section container
        const section = document.querySelector('div[data-testid*="profile_ExperienceTopLevelSection_"]');

        if (section) {
            // 2. Find all child divs where the componentkey starts with 'entity-collection-item'
            const items = section.querySelectorAll('div[componentkey^="entity-collection-item"]');
            const results = [];
            // 3. Loop through them if you want to look inside
            items.forEach(item => {
                const parsedData = parseExperienceItem(item);
                if (parsedData) {
                    results.push(parsedData);
                }
            });
            if (results.length > 0) { sendResponse({ data: JSON.stringify(results, null, 2) }); }
        } else {
            console.log("❌ Error: Experience container block not found.");
            sendResponse({ data: "❌ Error: Could not find the Experience section container. Make sure you are on a profile page and the section has loaded." });
        }
    }
    return true; // Keeps the message channel open
});
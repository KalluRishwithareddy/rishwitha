// ========================================
// TRACEBACK - SMART LOST & FOUND SYSTEM
// ========================================

// 1. Get HTML elements

const formArea = document.getElementById("formArea");
const matchResults = document.getElementById("matchResults");


// 2. Load saved reports

let reports = [];

try {
    reports = JSON.parse(localStorage.getItem("reports")) || [];
} catch (error) {
    reports = [];
}


// 3. Show Lost or Found form

function showForm(type) {

    formArea.innerHTML = `
        <h3>Report ${type} Item</h3>

        <form id="itemForm">

            <input type="text"
                id="itemName"
                placeholder="Enter item name"
                required>

            <select id="category" required>
                <option value="">Select Category</option>
                <option value="Electronics">Electronics</option>
                <option value="ID Card">ID Card</option>
                <option value="Books">Books</option>
                <option value="Wallet">Wallet</option>
                <option value="Accessories">Accessories</option>
                <option value="Other">Other</option>
            </select>

            <textarea id="description"
                placeholder="Describe your item"
                required></textarea>

            <label>Upload Item Photo:</label>

            <input type="file"
                id="itemImage"
                accept="image/*">

            <input type="text"
                id="location"
                placeholder="Enter location"
                required>

            <input type="text"
                id="contact"
                placeholder="Enter contact details"
                required>

            <button type="submit">Submit Report</button>

        </form>
    `;


    // 4. Submit report

    const itemForm = document.getElementById("itemForm");

    itemForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const imageFile =
            document.getElementById("itemImage").files[0];

        if (imageFile && imageFile.size > 500 * 1024) {
            alert("Please select an image smaller than 500 KB.");
            return;
        }

        if (imageFile && !imageFile.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        const item = {

            type: type,
            name: document.getElementById("itemName").value.trim(),
            category: document.getElementById("category").value,
            description: document.getElementById("description").value.trim(),
            location: document.getElementById("location").value.trim(),
            contact: document.getElementById("contact").value.trim(),
            image: ""

        };


        // Save report

        function saveItem() {

            const updatedReports = [...reports, item];

            try {

                localStorage.setItem(
                    "reports",
                    JSON.stringify(updatedReports)
                );

                reports = updatedReports;

            } catch (error) {

                alert("Storage is full. Please use a smaller image.");
                return;

            }

            alert("Report submitted successfully!");

            formArea.textContent = "Report submitted successfully!";

            findMatches();

        }


        // Read uploaded image

        if (imageFile) {

            const reader = new FileReader();

            reader.onload = function() {

                item.image = reader.result;
                saveItem();

            };

            reader.onerror = function() {

                alert("Image upload failed. Please try again.");

            };

            reader.readAsDataURL(imageFile);

        } else {

            saveItem();

        }

    });

}


// 5. Prepare text for comparison

function getWords(text) {

    const ignoredWords = [
        "the", "a", "an", "is", "and",
        "with", "of", "my", "it", "found",
        "lost", "item", "in", "on"
    ];

    return text.toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ")
        .split(/\s+/)
        .filter(word =>
            word.length > 1 &&
            !ignoredWords.includes(word)
        );

}


// 6. Calculate text similarity

function similarity(text1, text2) {

    const words1 = [...new Set(getWords(text1))];
    const words2 = [...new Set(getWords(text2))];

    if (words1.length === 0 || words2.length === 0) {
        return 0;
    }

    let common = 0;

    for (let word of words1) {

        if (words2.includes(word)) {
            common++;
        }

    }

    return common / Math.max(words1.length, words2.length);

}


// 7. Calculate matching score

function calculateScore(lostItem, foundItem) {

    let score = 0;

    // Category match: 30 points

    if (lostItem.category === foundItem.category) {
        score += 30;
    }

    // Name similarity: 35 points

    score += similarity(
        lostItem.name,
        foundItem.name
    ) * 35;

    // Description similarity: 30 points

    score += similarity(
        lostItem.description,
        foundItem.description
    ) * 30;

    // Location similarity: 5 points

    score += similarity(
        lostItem.location,
        foundItem.location
    ) * 5;

    return Math.round(score);

}


// 8. Find possible matches

function findMatches() {

    matchResults.innerHTML = "";

    let foundMatch = false;

    for (let i = 0; i < reports.length; i++) {

        for (let j = 0; j < reports.length; j++) {

            const lostItem = reports[i];
            const foundItem = reports[j];

            if (lostItem.type === "lost" &&
                foundItem.type === "found") {

                const score = calculateScore(
                    lostItem,
                    foundItem
                );

                // Display matches with score of 45 or more

                if (score >= 45) {

                    foundMatch = true;

                    const card = document.createElement("div");
                    card.className = "match-card";

                    const heading = document.createElement("h3");
                    heading.textContent = "Possible Match Found!";

                    card.appendChild(heading);

                    const percentage = document.createElement("p");

                    percentage.textContent =
                        "Rule-based similarity score: " + score + "%";

                    card.appendChild(percentage);

                    const details = document.createElement("p");

                    details.textContent =
                        "Lost Item: " + lostItem.name +
                        " | Found Item: " + foundItem.name;

                    card.appendChild(details);

                    const category = document.createElement("p");

                    category.textContent =
                        "Category: " + lostItem.category;

                    card.appendChild(category);


                    // Display both photos

                    const photos = document.createElement("div");
                    photos.className = "match-photos";

                    const lostBox = document.createElement("div");

                    const lostTitle = document.createElement("h4");
                    lostTitle.textContent = "Lost Item";

                    lostBox.appendChild(lostTitle);

                    if (lostItem.image) {

                        const img = document.createElement("img");
                        img.src = lostItem.image;
                        img.alt = "Lost item photo";

                        lostBox.appendChild(img);

                    } else {

                        lostBox.append("No photo uploaded");

                    }


                    const foundBox = document.createElement("div");

                    const foundTitle = document.createElement("h4");
                    foundTitle.textContent = "Found Item";

                    foundBox.appendChild(foundTitle);

                    if (foundItem.image) {

                        const img = document.createElement("img");
                        img.src = foundItem.image;
                        img.alt = "Found item photo";

                        foundBox.appendChild(img);

                    } else {

                        foundBox.append("No photo uploaded");

                    }

                    photos.appendChild(lostBox);
                    photos.appendChild(foundBox);

                    card.appendChild(photos);


                    // Display locations

                    const location = document.createElement("p");

                    location.textContent =
                        "Lost at: " + lostItem.location +
                        " | Found at: " + foundItem.location;

                    card.appendChild(location);

                    matchResults.appendChild(card);

                }

            }

        }

    }


    if (!foundMatch) {

        matchResults.textContent =
            "No possible matches found yet.";

    }

}


// 9. Show matches when website opens

findMatches();
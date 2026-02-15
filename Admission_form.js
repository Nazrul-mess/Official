document.addEventListener("DOMContentLoaded", function () {
    // Select all text input fields
    var inputs = document.querySelectorAll('input[type="text"]');

    // Add an event listener to each input field
    inputs.forEach(function (input) {
        input.addEventListener("input", function () {
            // Convert the input value to uppercase
            input.value = input.value.toUpperCase();
        });
    });
});


      function handleAppearanceChange() {
          var appearance = document.getElementById("Appearance").value;
          
          // Hide all sections by default
          document.getElementById("underGradSection").style.display = "none";
          document.getElementById("postGradSection").style.display = "none";
          document.getElementById("PhDSection").style.display = "none";
          document.getElementById("preparationSection").style.display = "none";
          document.getElementById("jobSection").style.display = "none";

          // Show specific section based on selection
          if (appearance === "Under Graduation") {
              document.getElementById("underGradSection").style.display = "block";
          } else if (appearance === "Post Graduation") {
              document.getElementById("postGradSection").style.display = "block";
          } else if (appearance === "PhD") {
              document.getElementById("PhDSection").style.display = "block";
          } else if (appearance === "Preparation For Examination") {
              document.getElementById("preparationSection").style.display = "block";
          } else if (appearance === "Doing Job") {
              document.getElementById("jobSection").style.display = "block";
          }
      }


       // Function to show popup notification
       function showPopup() {
        var popup = document.getElementById("popupNotification");
        popup.style.display = "block";

        // Hide the popup after 3 seconds
        setTimeout(function () {
          popup.style.display = "none";
        }, 3000);
      }

      // Handle form submission and reset
      document.addEventListener("DOMContentLoaded", function () {
        var form = document.querySelector("form");

        form.addEventListener("submit", function (e) {
          e.preventDefault(); // Prevent actual form submission for demonstration purposes

          // Show popup notification
          showPopup();

          // Submit the form via POST to Google Apps Script
          var xhr = new XMLHttpRequest();
          xhr.open("POST", form.action, true);
          xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

          // Collect form data
          var formData = new FormData(form);
          var params = new URLSearchParams(formData).toString();

          // Send form data
          xhr.send(params);

          // Reset the form fields after submission
          form.reset();
        });
      });


      function updateDistricts() {
            const districts = {
                "West Bengal":["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", 
                    "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", 
                    "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", 
                    "Uttar Dinajpur"],
                "Bihar": ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", 
                    "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", 
                    "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", 
                    "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", 
                    "Siwan", "Supaul", "Vaishali", "West Champaran"],
                 };

            const stateSelect = document.getElementById("state");
            const districtSelect = document.getElementById("district");

            const selectedState = stateSelect.value;
            const stateDistricts = districts[selectedState] || [];

            // Clear the district dropdown
            districtSelect.innerHTML = '<option value="">--Select a district--</option>';

            // Populate district dropdown
            stateDistricts.forEach(district => {
                const option = document.createElement("option");
                option.value = district;
                option.text = district;
                districtSelect.appendChild(option);
            });
        }


        function updatePoliceStations() {
            const policeStations = {
            "Alipurduar": ["Alipurduar", "Falakata", "Madarihat", "Kalchini", "Birpara", "Samuktala"],
            "Bankura": ["Bankura", "Bishnupur", "Khatra", "Indpur", "Barjora", "Sonamukhi", "Onda", "Patrasayer", "Raipur", "Simlapal"],
            "Birbhum": ["Suri", "Rampurhat", "Bolpur", "Dubrajpur", "Nalhati", "Murarai", "Mayureswar", "Labhpur", "Sainthia", "Rajnagar", "Mohammad Bazar", "Nanoor"],
            "Cooch Behar": ["Cooch Behar", "Dinhata", "Mathabhanga", "Tufanganj", "Mekhliganj", "Sitalkuchi"],
            "Dakshin Dinajpur": ["Balurghat", "Hili", "Kumarganj", "Tapan", "Gangarampur", "Harirampur"],
            "Darjeeling": ["Darjeeling", "Kurseong", "Siliguri", "Kalimpong", "Mirik", "Sukhiapokhri"],
            "Hooghly": ["Chinsurah", "Serampore", "Chandannagar", "Arambagh", "Bansberia", "Balagarh", "Pandua", "Haripal", "Polba", "Dhaniakhali"],
            "Howrah": ["Howrah", "Bally", "Shibpur", "Liluah", "Sankrail", "Domjur", "Jagacha", "Uluberia", "Panchla"],
            "Jalpaiguri": ["Jalpaiguri", "Dhupguri", "Rajganj", "Mal", "Matiali"],
            "Jhargram": ["Jhargram", "Gopiballavpur", "Belpahari", "Binpur", "Lalgarh", "Nayagram"],
            "Kalimpong": ["Kalimpong", "Pedong", "Gorubathan", "Algarah", "Lava"],
            "Kolkata": ["Ballygunge", "Bhowanipore", "Jorabagan", "Park Street", "Shakespeare Sarani", "Gariahat", "Tollygunge", "Lake Town", "New Alipore"],
            "Malda": ["Malda", "Old Malda", "English Bazar", "Kaliachak", "Gazole", "Harishchandrapur", "Chanchal", "Manikchak", "Ratua", "Baishnabnagar", "Bamangola", "Habibpur", "Pukhuria"],
            "Murshidabad": ["Berhampore", "Kandi", "Jangipur", "Lalgola", "Beldanga", "Raghunathganj", "Farakka", "Shamsherganj", "Suti", "Bhagwangola", "Hariharpara", "Domkal", "Murshidabad", "Jalangi", "Nabagram"],
            "Nadia": ["Krishnanagar", "Ranaghat", "Tehatta", "Chakdaha", "Santipur", "Nabadwip", "Kalyani", "Hanskhali", "Karimpur", "Nakashipara", "Chapra", "Dhubulia", "Shantipur"],
            "North 24 Parganas": ["Barasat", "Basirhat", "Bongaon", "Habra", "Barrackpore", "Dum Dum", "Bidhannagar", "Madhyamgram", "Baguiati", "Baranagar", "Noapara"],
            "Paschim Bardhaman": ["Asansol", "Durgapur", "Kulti", "Raniganj", "Barakar", "Jamuria", "Andal", "Salanpur"],
            "Paschim Medinipur": ["Kharagpur", "Ghatal", "Medinipur", "Daspur", "Debra", "Chandrakona", "Narayangarh", "Dantan", "Keshiary"],
            "Purba Bardhaman": ["Bardhaman", "Katwa", "Kalna", "Guskara", "Memari", "Manteswar", "Jamalpur", "Raina"],
            "Purba Medinipur": ["Tamluk", "Haldia", "Contai", "Nandigram", "Mahisadal", "Egra", "Bhagabanpur", "Ramnagar"],
            "Purulia": ["Purulia", "Raghunathpur", "Adra", "Jhalda", "Bagmundi", "Balarampur", "Manbazar", "Hura"],
            "South 24 Parganas": ["Diamond Harbour", "Canning", "Sonarpur", "Baruipur", "Jaynagar", "Kakdwip", "Namkhana", "Bhangar", "Bishnupur", "Falta"],
            "Uttar Dinajpur": ["Raiganj", "Islampur", "Kaliyaganj", "Chopra", "Itahar"]
        
            };

            const districtSelect = document.getElementById("district");
            const policeStationSelect = document.getElementById("policeStation");
            const policeStationInput = document.getElementById("policeStationInput");

            const selectedDistrict = districtSelect.value;
            const districtPoliceStations = policeStations[selectedDistrict] || [];

            // Clear the police station dropdown
            policeStationSelect.innerHTML = '<option value="">--Select a police station--</option>';

            // Check if district has predefined police stations
            if (districtPoliceStations.length > 0) {
                // Populate police station dropdown
                districtPoliceStations.forEach(policeStation => {
                    const option = document.createElement("option");
                    option.value = policeStation;
                    option.text = policeStation;
                    policeStationSelect.appendChild(option);
                });

                // Disable manual input if stations are available
                policeStationInput.disabled = true;
                policeStationInput.value = ''; // Clear the input field
            } else {
                // No police stations found, enable manual input
                policeStationInput.disabled = false;
            }
        }

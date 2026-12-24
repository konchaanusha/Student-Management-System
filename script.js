
const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchStudent = document.getElementById("searchStudent");
const courseFilter = document.getElementById("courseFilter");

let students = JSON.parse(localStorage.getItem("students")) || [];


// SAVE STUDENTS
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}


// UPDATE DASHBOARD
function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    document.getElementById("totalStudentsDetails").textContent =
        students.length;

    const courses = [...new Set(
        students.map(s => String(s.course || "").trim().toLowerCase())
    )];

    document.getElementById("totalCourses").textContent = courses.length;

    document.getElementById("courseWiseCount").textContent =
        students.length;

    updateCourseFilter();
    updateAttendanceSummary();
}


// COURSE FILTER
function updateCourseFilter() {
    const selected = courseFilter.value;

    courseFilter.innerHTML = '<option value="">All Courses</option>';

    const courses = [...new Set(
        students.map(s => String(s.course || "").trim())
    )];

    courses.forEach(course => {
        if (!course) return;

        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;

        courseFilter.appendChild(option);
    });

    courseFilter.value = selected;
}


// ATTENDANCE SUMMARY
function updateAttendanceSummary() {
    const present = students.filter(
        s => s.attendance === "Present"
    ).length;

    const absent = students.filter(
        s => s.attendance === "Absent"
    ).length;

    const percentage = students.length
        ? Math.round((present / students.length) * 100)
        : 0;

    document.getElementById("totalPresent").textContent = present;
    document.getElementById("totalAbsent").textContent = absent;

    document.getElementById("attendancePercentage").textContent =
        percentage + "%";

    document.getElementById("attendanceProgress").value = percentage;
}


// DISPLAY STUDENTS
function displayStudents(searchText = "") {
    studentList.innerHTML = "";

    const search = searchText.trim().toLowerCase();
    const selectedCourse = courseFilter.value;

    const filteredStudents = students
        .map((student, index) => ({ student, index }))
        .filter(item => {
            const student = item.student;

            const name = String(student.name || "").toLowerCase();
            const roll = String(student.roll || "").toLowerCase();

            const matchesSearch =
                name.includes(search) || roll.includes(search);

            const matchesCourse =
                !selectedCourse || student.course === selectedCourse;

            return matchesSearch && matchesCourse;
        });

    if (filteredStudents.length === 0) {
        studentList.innerHTML = "<li>No Students Found</li>";
    }

    filteredStudents.forEach(item => {
        const student = item.student;
        const index = item.index;

        const card = document.createElement("li");
        card.className = "student-card";

        const nameHeading = document.createElement("h3");
        nameHeading.className = "student-name";
        nameHeading.textContent = student.name;

        const info = document.createElement("p");

        info.textContent =
            "Roll Number: " + student.roll +
            " | Course: " + student.course;

        const attendanceStatus = document.createElement("p");

        attendanceStatus.textContent =
            "Attendance: " + (student.attendance || "Not Marked");

        const presentButton = document.createElement("button");
        presentButton.textContent = "Present";
        presentButton.onclick = () => markAttendance(index, "Present");

        const absentButton = document.createElement("button");
        absentButton.textContent = "Absent";
        absentButton.onclick = () => markAttendance(index, "Absent");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editStudent(index);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteStudent(index);

        card.append(
            nameHeading,
            info,
            attendanceStatus,
            presentButton,
            absentButton,
            editButton,
            deleteButton
        );

        studentList.appendChild(card);
    });

    updateDashboard();
}


// MARK ATTENDANCE
function markAttendance(index, status) {
    students[index].attendance = status;

    saveStudents();
    displayStudents(searchStudent.value);
}


// EDIT STUDENT
function editStudent(index) {
    const student = students[index];

    const newName = prompt("Enter Student Name:", student.name);
    if (newName === null) return;

    const newRoll = prompt("Enter Roll Number:", student.roll);
    if (newRoll === null) return;

    const newCourse = prompt("Enter Course:", student.course);
    if (newCourse === null) return;

    if (!newName.trim() || !newRoll.trim() || !newCourse.trim()) {
        alert("All fields are required!");
        return;
    }

    const duplicate = students.some((s, i) =>
        i !== index &&
        String(s.roll).toLowerCase() === newRoll.trim().toLowerCase()
    );

    if (duplicate) {
        alert("This Roll Number already exists!");
        return;
    }

    students[index].name = newName.trim();
    students[index].roll = newRoll.trim();
    students[index].course = newCourse.trim();

    saveStudents();

    displayStudents(searchStudent.value);
    displayStudentsPage();

    alert("Student Updated Successfully!");
}


// DELETE STUDENT
function deleteStudent(index) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students.splice(index, 1);

    saveStudents();

    displayStudents(searchStudent.value);
    displayStudentsPage();
}


// ADD STUDENT
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("rollNumber").value.trim();
    const course = document.getElementById("course").value.trim();

    if (!name || !roll || !course) {
        alert("Please enter all details!");
        return;
    }

    const duplicate = students.some(s =>
        String(s.roll).toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        alert("Roll Number already exists!");
        return;
    }

    students.push({
        name: name,
        roll: roll,
        course: course,
        attendance: ""
    });

    saveStudents();
    studentForm.reset();

    displayStudents(searchStudent.value);

    alert("Student Added Successfully!");
});


// SEARCH STUDENTS
searchStudent.addEventListener("input", function() {
    displayStudents(searchStudent.value);
});


// FILTER COURSE
courseFilter.addEventListener("change", function() {
    displayStudents(searchStudent.value);
});


// SHOW STUDENTS PAGE
function showStudentsPage() {
    document.querySelector(".container").style.display = "none";

    document.getElementById("coursesPage").style.display = "none";
    document.getElementById("studentsPage").style.display = "block";

    displayStudentsPage();
}


// DISPLAY STUDENTS PAGE
function displayStudentsPage(searchText = "") {
    const list = document.getElementById("studentsPageList");

    list.innerHTML = "";

    document.getElementById("studentsPageCount").textContent =
        students.length;

    const search = searchText.trim().toLowerCase();

    const filtered = students.filter(student =>
        String(student.name || "").toLowerCase().includes(search) ||
        String(student.roll || "").toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        list.innerHTML = "<li>No Students Found</li>";
        return;
    }

    filtered.forEach(student => {
        const item = document.createElement("li");
        item.className = "student-card";

        const nameHeading = document.createElement("h3");
        nameHeading.className = "student-name";
        nameHeading.textContent = student.name;

        const info = document.createElement("p");

        info.textContent =
            "Roll: " + student.roll +
            " | Course: " + student.course;

        const index = students.indexOf(student);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editStudent(index);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteStudent(index);

        item.append(nameHeading, info, editButton, deleteButton);

        list.appendChild(item);
    });
}


// STUDENTS PAGE SEARCH
document.getElementById("studentsPageSearch").addEventListener(
    "input",
    function() {
        displayStudentsPage(this.value);
    }
);


// SHOW COURSES PAGE
function showCoursesPage() {
    document.querySelector(".container").style.display = "none";

    document.getElementById("studentsPage").style.display = "none";
    document.getElementById("coursesPage").style.display = "block";

    const courseList = document.getElementById("allCoursesList");

    courseList.innerHTML = "";

    const courses = [...new Set(
        students.map(s => String(s.course || "").trim()).filter(Boolean)
    )];

    if (courses.length === 0) {
        courseList.textContent = "No Courses Added Yet";
        return;
    }

    courses.forEach(course => {
        const count = students.filter(s =>
            String(s.course || "").trim().toLowerCase() === course.toLowerCase()
        ).length;

        const item = document.createElement("p");
        item.textContent = course + " : " + count + " Students";

        courseList.appendChild(item);
    });
}


// GO BACK
function goBack() {
    document.getElementById("studentsPage").style.display = "none";
    document.getElementById("coursesPage").style.display = "none";

    document.querySelector(".container").style.display = "block";
}


// STUDENT LOGIN
function studentLogin() {
    const roll = document.getElementById("loginRoll").value.trim();

    const student = students.find(s =>
        String(s.roll).toLowerCase() === roll.toLowerCase()
    );

    document.getElementById("loginMessage").textContent =
        student ? "Welcome " + student.name + "!" : "Student not found!";
}


// ADD FEE
function addFee() {
    const fee = Number(document.getElementById("studentFee").value);

    if (!Number.isFinite(fee) || fee <= 0) {
        document.getElementById("feeMessage").textContent =
            "Please enter a valid fee amount!";
        return;
    }

    document.getElementById("feeMessage").textContent =
        "Fee Added: ₹" + fee;
}


// INITIAL DISPLAY
displayStudents();

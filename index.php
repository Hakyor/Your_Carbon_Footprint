<?php
// Start session to check if user is logged in
session_start();

// Check both session and localStorage (via cookie)
$isLoggedIn = false;

if (isset($_SESSION['user_id'])) {
    $isLoggedIn = true;
} elseif (isset($_COOKIE['user_data'])) {
    // Check if user data exists in cookie (from localStorage)
    $userData = json_decode($_COOKIE['user_data'], true);
    if ($userData && isset($userData['id'])) {
        $isLoggedIn = true;
        $_SESSION['user_id'] = $userData['id'];
        $_SESSION['user_name'] = $userData['name'];
    }
}

if ($isLoggedIn) {
    // User is logged in, redirect to main page
    header('Location: Carbonfootprint1.html');
    exit;
} else {
    // User is not logged in, redirect to login page
    header('Location: login.html');
    exit;
}
?>
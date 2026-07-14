<?php
// Simple PHP server for Carbon Footprint
$host = 'localhost';
$port = 8000;

echo "Starting PHP server on http://^$host:^$port\n";
echo "Press Ctrl+C to stop the server\n";

// Check if comments file is writable
$comments_file = 'comments_data.json';
if (file_exists($comments_file)) {
    if (is_writable($comments_file)) {
        echo "✓ comments_data.json is writable\n";
    } else {
        echo "⚠ comments_data.json is not writable - attempting to fix...\n";
        if (chmod($comments_file, 0666)) {
            echo "✓ Fixed permissions for comments_data.json\n";
        } else {
            echo "❌ Could not fix permissions automatically\n";
            echo "   Please manually set write permissions on the file\n";
        }
    }
} else {
    echo "❌ comments_data.json does not exist\n";
}

echo "Server started at: http://^$host:^$port\n";
echo "Main page: http://^$host:^$port/index.html\n";

// Start the server
shell_exec("php -S ^$host:^$port");
?>

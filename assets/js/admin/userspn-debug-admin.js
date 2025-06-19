(function($) {
    'use strict';

    // Debug function to log to console
    function debugLog(message) {
        if (typeof console !== 'undefined' && console.log) {
            console.log('USERSPN Debug Admin:', message);
        }
    }

    $(document).ready(function() {
        debugLog('Debug admin script loaded');
        
        // Check if userspn_debug object is available
        if (typeof userspn_debug === 'undefined') {
            debugLog('ERROR: userspn_debug object not found');
            alert('Debug system not properly initialized. Please refresh the page.');
            return;
        }
        
        debugLog('userspn_debug object found: ' + JSON.stringify(userspn_debug));
        
        // View debug log
        $('#userspn-view-log').on('click', function(e) {
            e.preventDefault();
            debugLog('View log button clicked');
            
            var button = $(this);
            button.prop('disabled', true).text('Loading...');
            
            // Show loading message
            $('#userspn-log-content').html('<p>Loading debug log...</p>');
            $('#userspn-debug-log-container').show();
            
            $.ajax({
                url: userspn_debug.ajax_url,
                type: 'POST',
                data: {
                    action: 'userspn_get_debug_log',
                    nonce: userspn_debug.nonce
                },
                success: function(response) {
                    debugLog('AJAX response received: ' + JSON.stringify(response));
                    
                    if (response.success) {
                        $('#userspn-log-content').html(response.data.log_content);
                        debugLog('Log content loaded successfully');
                    } else {
                        var errorMsg = response.data ? response.data.message : 'Unknown error';
                        $('#userspn-log-content').html('<p style="color: red;">Error loading debug log: ' + errorMsg + '</p>');
                        debugLog('Error loading log: ' + errorMsg);
                    }
                },
                error: function(xhr, status, error) {
                    debugLog('AJAX error: ' + status + ' - ' + error);
                    debugLog('XHR status: ' + xhr.status);
                    debugLog('XHR response: ' + xhr.responseText);
                    
                    $('#userspn-log-content').html('<p style="color: red;">AJAX Error: ' + status + ' - ' + error + '</p>');
                },
                complete: function() {
                    button.prop('disabled', false).text('View Debug Log');
                }
            });
        });
        
        // Clear debug log
        $('#userspn-clear-log').on('click', function(e) {
            e.preventDefault();
            debugLog('Clear log button clicked');
            
            if (confirm('Are you sure you want to clear the debug log?')) {
                var button = $(this);
                button.prop('disabled', true).text('Clearing...');
                
                $.ajax({
                    url: userspn_debug.ajax_url,
                    type: 'POST',
                    data: {
                        action: 'userspn_clear_debug_log',
                        nonce: userspn_debug.nonce
                    },
                    success: function(response) {
                        debugLog('Clear log response: ' + JSON.stringify(response));
                        
                        if (response.success) {
                            alert('Debug log cleared successfully');
                            $('#userspn-debug-log-container').hide();
                        } else {
                            var errorMsg = response.data ? response.data.message : 'Unknown error';
                            alert('Error clearing debug log: ' + errorMsg);
                        }
                    },
                    error: function(xhr, status, error) {
                        debugLog('Clear log AJAX error: ' + status + ' - ' + error);
                        alert('Error clearing debug log: ' + error);
                    },
                    complete: function() {
                        button.prop('disabled', false).text('Clear Debug Log');
                    }
                });
            }
        });
        
        // Download debug log
        $('#userspn-download-log').on('click', function(e) {
            e.preventDefault();
            debugLog('Download log button clicked');
            
            var button = $(this);
            button.prop('disabled', true).text('Preparing...');
            
            $.ajax({
                url: userspn_debug.ajax_url,
                type: 'POST',
                data: {
                    action: 'userspn_download_debug_log',
                    nonce: userspn_debug.nonce
                },
                success: function(response) {
                    debugLog('Download log response: ' + JSON.stringify(response));
                    
                    if (response.success) {
                        // Create download link
                        var link = document.createElement('a');
                        link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(response.data.log_content);
                        link.download = 'userspn-debug-' + new Date().toISOString().slice(0, 10) + '.log';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        debugLog('Download initiated');
                    } else {
                        var errorMsg = response.data ? response.data.message : 'Unknown error';
                        alert('Error downloading debug log: ' + errorMsg);
                    }
                },
                error: function(xhr, status, error) {
                    debugLog('Download log AJAX error: ' + status + ' - ' + error);
                    alert('Error downloading debug log: ' + error);
                },
                complete: function() {
                    button.prop('disabled', false).text('Download Debug Log');
                }
            });
        });
        
        // Add fallback functionality - direct log viewing without AJAX
        $('#userspn-view-log-direct').on('click', function(e) {
            e.preventDefault();
            debugLog('Direct view log button clicked');
            
            // Show a simple message
            $('#userspn-log-content').html('<p>Direct log viewing not available. Please use the AJAX version.</p>');
            $('#userspn-debug-log-container').show();
        });
        
        // Auto-refresh log content if visible
        var logRefreshInterval;
        
        function startLogRefresh() {
            if ($('#userspn-debug-log-container').is(':visible')) {
                logRefreshInterval = setInterval(function() {
                    debugLog('Auto-refreshing log');
                    $('#userspn-view-log').click();
                }, 5000); // Refresh every 5 seconds
            }
        }
        
        function stopLogRefresh() {
            if (logRefreshInterval) {
                clearInterval(logRefreshInterval);
                logRefreshInterval = null;
                debugLog('Auto-refresh stopped');
            }
        }
        
        // Start/stop auto-refresh when log container is shown/hidden
        $('#userspn-view-log').on('click', function() {
            setTimeout(function() {
                if ($('#userspn-debug-log-container').is(':visible')) {
                    startLogRefresh();
                } else {
                    stopLogRefresh();
                }
            }, 100);
        });
        
        // Stop refresh when page is hidden
        $(window).on('blur', function() {
            stopLogRefresh();
        });
        
        $(window).on('focus', function() {
            if ($('#userspn-debug-log-container').is(':visible')) {
                startLogRefresh();
            }
        });
        
        debugLog('Debug admin script initialization complete');
    });

})(jQuery); 
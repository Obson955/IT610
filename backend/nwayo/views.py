from django.http import HttpResponse
from django.views.generic import View
from django.shortcuts import render

class HomePageView(View):
    def get(self, request):
        """
        Simple homepage view that provides API documentation links
        """
        html_content = """
        <!DOCTYPE html>
        <html>
        <head>
            <title>Nwayo API</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    margin: 0;
                    padding: 20px;
                    max-width: 800px;
                    margin: 0 auto;
                }
                h1 {
                    color: #2c3e50;
                    border-bottom: 1px solid #eee;
                    padding-bottom: 10px;
                }
                h2 {
                    color: #3498db;
                    margin-top: 30px;
                }
                ul {
                    padding-left: 20px;
                }
                li {
                    margin-bottom: 10px;
                }
                a {
                    color: #3498db;
                    text-decoration: none;
                }
                a:hover {
                    text-decoration: underline;
                }
                .api-link {
                    display: block;
                    margin: 5px 0;
                    font-family: monospace;
                    background-color: #f8f9fa;
                    padding: 5px 10px;
                    border-radius: 4px;
                }
                .admin-link {
                    margin-top: 30px;
                    padding: 10px;
                    background-color: #3498db;
                    color: white;
                    display: inline-block;
                    border-radius: 4px;
                }
                .admin-link:hover {
                    background-color: #2980b9;
                    text-decoration: none;
                }
            </style>
        </head>
        <body>
            <h1>Welcome to Nwayo API</h1>
            
            <p>This is the backend API server for the Nwayo job platform. The frontend application communicates with this API to provide the user interface.</p>
            
            <h2>API Endpoints</h2>
            
            <h3>Accounts</h3>
            <ul>
                <li><a href="/api/accounts/register/" class="api-link">/api/accounts/register/</a> - Register new user</li>
                <li><a href="/api/accounts/login/" class="api-link">/api/accounts/login/</a> - User login</li>
                <li><a href="/api/accounts/profile/" class="api-link">/api/accounts/profile/</a> - User profile</li>
            </ul>
            
            <h3>Jobs</h3>
            <ul>
                <li><a href="/api/jobs/" class="api-link">/api/jobs/</a> - Job listings</li>
            </ul>
            
            <h3>Messaging</h3>
            <ul>
                <li><a href="/api/messaging/conversations/" class="api-link">/api/messaging/conversations/</a> - User conversations</li>
                <li><a href="/api/messaging/messages/" class="api-link">/api/messaging/messages/</a> - Messages</li>
            </ul>
            
            <h3>Authentication</h3>
            <ul>
                <li><a href="/api-token-auth/" class="api-link">/api-token-auth/</a> - Get authentication token</li>
            </ul>
            
            <p>
                <a href="/admin/" class="admin-link">Go to Admin Panel</a>
            </p>
        </body>
        </html>
        """
        return HttpResponse(html_content)
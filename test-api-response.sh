#!/bin/bash
curl -s http://localhost:3000/api/courses/b0a39a8d-2bf3-411d-96c1-3fc315e50701 > /tmp/course-api-response.json
cat /tmp/course-api-response.json

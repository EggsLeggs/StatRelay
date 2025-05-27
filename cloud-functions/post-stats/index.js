const functions = require('@google-cloud/functions-framework');

const postStats = async (req, res) => {
  try {
    const payload = req.body;

    // Validate required fields
    if (!payload.url || !payload.headers || !payload.body || !payload.connectionId || !payload.payloadBotId) {
      console.error('Missing required fields:', payload);
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Make the request 
    const response = await fetch(payload.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...payload.headers
      },
      body: JSON.stringify(payload.body)
    });
    
    let responseData;
    try {
      responseData = await response.json();
    } catch (error) {
      // If response is not JSON, use text
      responseData = await response.text();
    }

    const result = {
      statusCode: response.status,
      connectionId: payload.connectionId,
      payloadBotId: payload.payloadBotId,
      data: responseData
    };

    if (!response.ok) {
      console.error('Error posting stats:', result);
    } else {
      console.log('Successfully posted stats:', result);
    }

    // Return the status from the upstream API
    res.status(response.status).json(result);
  } catch (error) {
    console.error('Error posting stats:', error);
    res.status(500).json({
      statusCode: 500,
      error: 'Internal Server Error',
      message: error.message
    });
  }
};

functions.http('postStats', postStats);

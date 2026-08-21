import 'dotenv/config';
import express from 'express';
import { connectDatabase } from './database.js';
import { Lead } from './models/lead.js';
import http from 'http';
import { Server } from 'socket.io';

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;
const META_VERIFY_TOKEN = process.env.META_VERIFY_TOKEN;
const META_FORM_ID = process.env.META_FORM_ID;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(express.json());

io.on('connection', (socket) => {
  console.log('A device is connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('A device is disconnected:', socket.id);
  });
});

app.get('/api/leads', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });

    res.status(200).json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);

    res.status(500).json({
      message: 'Failed to fetch leads',
    });
  }
});

app.post('/api/leads', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);

    io.emit('new-lead', lead);

    console.log('Lead created manually:', lead);

    res.status(201).json(lead);
  } catch (error) {
    console.error('Error creating lead:', error);

    res.status(500).json({
      message: 'Failed to create lead',
    });
  }
});

app.get('/webhook/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === META_VERIFY_TOKEN) {
    console.log('Meta webhook verified successfully');
    return res.status(200).send(challenge);
  }

  console.log('Meta webhook verification failed');
  return res.sendStatus(403);
});

app.post('/webhook/meta', async (req, res) => {
  console.log(
    'Meta webhook received:',
    JSON.stringify(req.body, null, 2)
  );

  try {
    const entries = req.body?.entry || [];

    for (const entry of entries) {
      const changes = entry?.changes || [];

      for (const change of changes) {
        if (change.field !== 'leadgen') {
          continue;
        }

        const webhookFormId = String(
          change.value?.form_id || ''
        );

        const formId =
          webhookFormId === '444444444444'
            ? META_FORM_ID
            : webhookFormId;

        console.log('Webhook form ID:', webhookFormId);
        console.log('Using form ID:', formId);

        if (!formId) {
          console.log('No form ID received');
          continue;
        }

        let latestLead = null;

        for (let attempt = 1; attempt <= 5; attempt++) {
          console.log(`Checking Meta leads (attempt ${attempt}/5)...`);

          const metaUrl =
            `https://graph.facebook.com/v26.0/${formId}/leads` +
            `?fields=id,created_time,field_data` +
            `&access_token=${META_ACCESS_TOKEN}`;

          const response = await fetch(metaUrl);
          const data = await response.json();

          console.log(
            'Meta leads response:',
            JSON.stringify(data, null, 2)
          );

          if (!response.ok) {
            console.error('Meta API error:', data);
            break;
          }

          const leads = data?.data || [];

          if (leads.length > 0) {
            latestLead = leads.sort(
              (a: any, b: any) =>
                new Date(b.created_time).getTime() -
                new Date(a.created_time).getTime()
            )[0];

            break;
          }

          if (attempt < 5) {
            await new Promise((resolve) =>
              setTimeout(resolve, 2000)
            );
          }
        }

        if (!latestLead) {
          console.log('No lead found after retrying');
          continue;
        }

        const fieldData = latestLead.field_data || [];

        const getField = (name: string) => {
          const field = fieldData.find(
            (item: any) => item.name === name
          );

          return field?.values?.[0] || '';
        };

        const leadData = {
          name: getField('full_name'),
          email: getField('email'),
          phone: getField('phone_number'),
        };

        console.log('Parsed lead:', leadData);

        if (
          !leadData.name ||
          !leadData.email ||
          !leadData.phone
        ) {
          console.log('Lead is missing required information');
          continue;
        }

        const existingLead = await Lead.findOne({
          email: leadData.email,
          createdAt: {
            $gte: new Date(
              new Date(latestLead.created_time).getTime() - 60000
            ),
          },
        });

        if (existingLead) {
          console.log(
            'Lead already exists:',
            existingLead._id
          );
          continue;
        }

        const lead = await Lead.create(leadData);

        console.log(
          'Lead saved to MongoDB:',
          lead._id
        );

        io.emit('new-lead', lead);

        console.log(
          'New lead emitted through Socket.IO'
        );
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error(
      'Webhook processing error:',
      error
    );

    res.sendStatus(500);
  }
});
app.get('/test-meta/:leadId', async (req, res) => {
  try {
    const leadId = req.params.leadId;

    const response = await fetch(
      `https://graph.facebook.com/v26.0/${leadId}` +
        `?fields=field_data,created_time` +
        `&access_token=${META_ACCESS_TOKEN}`
    );

    const data = await response.json();

    console.log('Meta lead response:', data);

    res.status(response.status).json(data);
  } catch (error) {
    console.error('Meta API error:', error);

    res.status(500).json({
      message: 'Failed to fetch lead from Meta',
    });
  }
});

async function startServer() {
  try {
    await connectDatabase();

    server.listen(PORT, () => {
      console.log(`Server is running on port: ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
}

startServer();
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGoalRoadmap } from './roadmap';
import { getUnitsByLang } from '../../infrastructure/data/curriculum';

test('buildGoalRoadmap maps Travel goal milestones and marks completed, current, and upcoming nodes', () => {
  const deUnits = getUnitsByLang('de');
  const roadmap = buildGoalRoadmap({
    targetLang: 'de',
    goal: 'travel',
    units: deUnits,
    completedUnits: ['de-u1'],
    quizHistory: [
      {
        unitId: 'de-u1',
        lang: 'de',
        score: 4,
        total: 5,
        accuracy: 80,
        completedAt: '2026-11-27T14:00:00.000Z',
      },
    ],
    uiLang: 'en',
  });

  assert.equal(roadmap.goal, 'travel');
  assert.equal(roadmap.roadmapHeadline, 'German Travel Roadmap');
  assert.equal(roadmap.completedCount, 1);
  assert.equal(roadmap.totalUnits, 3);
  assert.equal(roadmap.progressPct, 33);
  assert.equal(roadmap.unitNodes.length, 3);

  assert.equal(roadmap.unitNodes[0].status, 'completed');
  assert.equal(roadmap.unitNodes[0].milestoneTitle, 'Arrival & Greetings');
  assert.equal(roadmap.unitNodes[0].bestAccuracy, 80);

  assert.equal(roadmap.unitNodes[1].status, 'current');
  assert.equal(roadmap.unitNodes[1].milestoneTitle, 'Cafés & Dining');

  assert.equal(roadmap.unitNodes[2].status, 'upcoming');
  assert.equal(roadmap.unitNodes[2].milestoneTitle, 'Transit & Directions');

  assert.equal(roadmap.destinationNode.status, 'upcoming');
  assert.equal(roadmap.destinationNode.title, 'Travel-Ready');
  assert.equal(roadmap.destinationNode.remainingUnits, 2);
});

test('buildGoalRoadmap adapts copy to Business goal and completes destination node when all units finish', () => {
  const enUnits = getUnitsByLang('en');
  const roadmap = buildGoalRoadmap({
    targetLang: 'en',
    goal: 'career',
    units: enUnits,
    completedUnits: ['en-u1', 'en-u2', 'en-u3'],
    quizHistory: [],
    uiLang: 'tr',
  });

  assert.equal(roadmap.goal, 'career');
  assert.equal(roadmap.roadmapHeadline, 'İngilizce İş İletişimi Yol Haritası');
  assert.equal(roadmap.progressPct, 100);
  assert.equal(roadmap.trackProgressRatio, 1);
  assert.equal(roadmap.unitNodes[0].milestoneTitle, 'Profesyonel Tanışma');
  assert.equal(roadmap.destinationNode.status, 'completed');
  assert.equal(roadmap.destinationNode.title, 'İş İletişimine Hazır');
  assert.equal(roadmap.destinationNode.remainingUnits, 0);
});
